import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../../src/config/db.js'

const router = express.Router()

const VALID_CONTRACT_STATUSES = new Set([
  'DRAFT',
  'ASSIGNED',
  'ACCEPTED',
  'IN_PROGRESS',
  'PARTIALLY_COMPLETED',
  'COMPLETED',
  'DELAYED',
  'CANCELLED',
])

async function requireCompanyUser(req, res) {
  const token = req.cookies?.token
  if (!token) {
    res.status(401).json({ message: 'Unauthorized. Please log in.' })
    return null
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    res.status(401).json({ message: 'Invalid or expired session.' })
    return null
  }

  if (!decoded?.userId) {
    res.status(401).json({ message: 'Unauthorized. Please log in.' })
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, type: true },
  })

  if (!user) {
    res.status(401).json({ message: 'User account not found.' })
    return null
  }

  if (user.type !== 'COMPANY') {
    res.status(403).json({ message: 'Access denied. Company account required.' })
    return null
  }

  return user
}

class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

function round3(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round(num * 1000) / 1000
}

function parseDateValue(val) {
  if (!val) return null
  const str = String(val).trim()
  const d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(`${str}T00:00:00.000Z`) : new Date(str)
  return Number.isNaN(d.getTime()) ? null : d
}

function normalizeRequirementsInput(rawList, assignedQuantity) {
  const byResource = new Map()
  for (const row of rawList) {
    if (!row || !row.resourceId) continue
    const resourceId = String(row.resourceId).trim()
    if (!resourceId) continue

    let requiredQuantity =
      row.requiredQuantity !== undefined && row.requiredQuantity !== '' && row.requiredQuantity !== null
        ? Number(row.requiredQuantity)
        : null
    const quantityPerUnit =
      row.quantityPerUnit !== undefined && row.quantityPerUnit !== '' && row.quantityPerUnit !== null
        ? Number(row.quantityPerUnit)
        : null

    if (requiredQuantity === null && quantityPerUnit !== null) {
      requiredQuantity = quantityPerUnit * assignedQuantity
    }

    requiredQuantity = round3(requiredQuantity)
    if (!Number.isFinite(requiredQuantity) || requiredQuantity <= 0) {
      return {
        items: null,
        error: 'Each resource requirement must have a positive quantity.',
      }
    }

    const prev = byResource.get(resourceId)
    if (prev) {
      prev.requiredQuantity = round3(prev.requiredQuantity + requiredQuantity)
      if (quantityPerUnit && quantityPerUnit > 0) {
        prev.quantityPerUnit = round3(
          (prev.quantityPerUnit || 0) + quantityPerUnit
        )
      }
    } else {
      byResource.set(resourceId, {
        resourceId,
        requiredQuantity,
        quantityPerUnit:
          quantityPerUnit && Number.isFinite(quantityPerUnit) && quantityPerUnit > 0
            ? Math.round(quantityPerUnit * 10000) / 10000
            : null,
      })
    }
  }
  return { items: Array.from(byResource.values()), error: null }
}

async function applyResourceAllocations(tx, contractId, desiredItems, existingAllocations = []) {
  const desiredMap = new Map()
  for (const item of desiredItems) {
    desiredMap.set(item.resourceId, round3(item.requiredQuantity))
  }

  const existingMap = new Map()
  for (const alloc of existingAllocations) {
    existingMap.set(alloc.resourceId, round3(Number(alloc.quantityDeducted)))
  }

  const allIds = Array.from(new Set([...desiredMap.keys(), ...existingMap.keys()]))
  if (allIds.length === 0) return

  const resourceRows = await tx.resource.findMany({
    where: { id: { in: allIds } },
    select: {
      id: true,
      name: true,
      unit: true,
      currentStock: true,
      reservedStock: true,
      isActive: true,
    },
  })
  const resourceById = new Map(resourceRows.map((r) => [r.id, r]))

  const insufficientResources = []
  for (const resourceId of allIds) {
    const resRow = resourceById.get(resourceId)
    if (!resRow) {
      throw new HttpError(404, 'Selected resource not found.')
    }

    const desiredQty = desiredMap.get(resourceId) || 0
    const prevQty = existingMap.get(resourceId) || 0
    const delta = round3(desiredQty - prevQty)

    if (delta > 0) {
      const currentStock = Number(resRow.currentStock ?? 0)
      const reservedStock = Number(resRow.reservedStock ?? 0)
      const available = Math.max(0, round3(currentStock - reservedStock))

      if (!resRow.isActive || available + 1e-9 < delta) {
        insufficientResources.push({
          resourceId: resRow.id,
          name: resRow.name,
          unit: resRow.unit,
          required: desiredQty,
          additionalRequired: delta,
          available,
          shortfall: round3(delta - available),
          isActive: resRow.isActive,
        })
      }
    }
  }

  if (insufficientResources.length > 0) {
    const details = insufficientResources
      .map((r) =>
        !r.isActive
          ? `${r.name} (inactive, needed ${r.additionalRequired} ${r.unit})`
          : `${r.name} (needed ${r.additionalRequired} ${r.unit}, available ${r.available} ${r.unit}, short by ${r.shortfall} ${r.unit})`
      )
      .join('; ')
    throw new HttpError(409, `Resource insufficient: ${details}`, {
      insufficientResources,
    })
  }

  for (const resourceId of allIds) {
    const resRow = resourceById.get(resourceId)
    const desiredQty = desiredMap.get(resourceId) || 0
    const prevQty = existingMap.get(resourceId) || 0
    const delta = round3(desiredQty - prevQty)

    if (delta < 0) {
      await tx.resource.update({
        where: { id: resourceId },
        data: { currentStock: { increment: round3(Math.abs(delta)) } },
      })
    } else if (delta > 0) {
      const minStockAfterReserved = round3(Number(resRow.reservedStock ?? 0) + delta)
      const dec = await tx.resource.updateMany({
        where: {
          id: resourceId,
          isActive: true,
          currentStock: { gte: minStockAfterReserved },
        },
        data: {
          currentStock: { decrement: delta },
        },
      })
      if (dec.count === 0) {
        const available = Math.max(
          0,
          round3(Number(resRow.currentStock ?? 0) - Number(resRow.reservedStock ?? 0))
        )
        throw new HttpError(
          409,
          `Resource insufficient: ${resRow.name} (needed ${delta} ${resRow.unit}, available ${available} ${resRow.unit})`,
          {
            insufficientResources: [
              {
                resourceId: resRow.id,
                name: resRow.name,
                unit: resRow.unit,
                required: desiredQty,
                additionalRequired: delta,
                available,
                shortfall: round3(delta - available),
                isActive: resRow.isActive,
              },
            ],
          }
        )
      }
    }

    if (desiredQty <= 0 && prevQty > 0) {
      await tx.contractResourceAllocation.delete({
        where: { contractId_resourceId: { contractId, resourceId } },
      })
    } else if (desiredQty > 0) {
      await tx.contractResourceAllocation.upsert({
        where: { contractId_resourceId: { contractId, resourceId } },
        create: {
          contractId,
          resourceId,
          quantityDeducted: desiredQty,
        },
        update: {
          quantityDeducted: desiredQty,
        },
      })
    }
  }
}

router.get('/getall', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const [contracts, contractors, products, acceptedOrders, resources] = await Promise.all([
      prisma.contract.findMany({
        include: {
          contractor: {
            select: {
              id: true,
              name: true,
              mobile: true,
              dailyCapacity: true,
            },
          },
          product: {
            select: {
              id: true,
              productName: true,
              category: true,
            },
          },
          acceptedOrder: {
            select: {
              id: true,
              orderCode: true,
              productId: true,
              productName: true,
              customerName: true,
              totalQuantity: true,
              remainingQuantity: true,
              expectedDeliveryDate: true,
            },
          },
          resourceAllocations: {
            include: {
              resource: {
                select: {
                  id: true,
                  name: true,
                  category: true,
                  unit: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.contractor.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          mobile: true,
          address: true,
          dailyCapacity: true,
        },
        orderBy: { name: 'asc' },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        select: {
          id: true,
          productName: true,
          category: true,
          resourceRequirements: {
            include: {
              resource: {
                select: {
                  id: true,
                  name: true,
                  category: true,
                  unit: true,
                  currentStock: true,
                  reservedStock: true,
                  isActive: true,
                },
              },
            },
          },
        },
        orderBy: { productName: 'asc' },
      }),
      prisma.acceptedOrder.findMany({
        include: {
          product: {
            select: {
              id: true,
              productName: true,
              category: true,
            },
          },
          order: {
            select: {
              id: true,
              orderCode: true,
              status: true,
              expectedDeliveryDate: true,
            },
          },
        },
        orderBy: { acceptedAt: 'desc' },
      }),
      prisma.resource.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          category: true,
          unit: true,
          currentStock: true,
          reservedStock: true,
          minimumStock: true,
          dailyCapacity: true,
        },
        orderBy: { name: 'asc' },
      }),
    ])

    return res.status(200).json({
      message: 'Successfully fetched contracts',
      data: contracts,
      contractors,
      products,
      acceptedOrders,
      resources,
    })
  } catch (err) {
    console.error('Error fetching contracts:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.post('/contractors/create', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const input = req.body || {}
    const name = String(input.name || '').trim()
    const mobile = String(input.mobile || '').trim()
    const address = input.address ? String(input.address).trim() : null
    const dailyCapacity = Number(input.dailyCapacity)

    if (!name) {
      return res.status(400).json({ message: 'Contractor name is required.' })
    }
    if (!mobile) {
      return res.status(400).json({ message: 'Contractor mobile number is required.' })
    }
    if (!Number.isInteger(dailyCapacity) || dailyCapacity <= 0) {
      return res.status(400).json({ message: 'Daily capacity must be a positive whole number.' })
    }

    const created = await prisma.contractor.create({
      data: {
        name,
        mobile,
        address,
        dailyCapacity,
        isActive: true,
      },
    })

    return res.status(201).json({
      success: true,
      message: 'Contractor added successfully',
      data: created,
    })
  } catch (err) {
    if (err?.code === 'P2002') {
      return res.status(409).json({ message: 'A contractor with this mobile number already exists.' })
    }
    console.error('Error creating contractor:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.post('/create', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const input = req.body?.contract || req.body || {}
    const contractCode = String(input.contractCode || '').trim()
    const contractName = String(input.contractName || '').trim()
    const contractorId = String(input.contractorId || '').trim()
    const productId = String(input.productId || '').trim()
    const acceptedOrderId = input.acceptedOrderId
      ? String(input.acceptedOrderId).trim()
      : null
    const assignedQuantity = Number(input.assignedQuantity)
    const completedQuantity = Number(input.completedQuantity ?? 0)
    const dailyCapacity = Number(input.dailyCapacity)
    const startDate = parseDateValue(input.startDate)
    const deliveryDate = parseDateValue(input.deliveryDate)
    const status = String(input.status || 'DRAFT').trim()
    const remarks = input.remarks ? String(input.remarks).trim() : null

    if (!contractCode) {
      return res.status(400).json({ message: 'Contract code is required.' })
    }
    if (!contractName) {
      return res.status(400).json({ message: 'Contract name is required.' })
    }
    if (!contractorId || !productId) {
      return res.status(400).json({ message: 'Contractor and product are required.' })
    }
    if (!Number.isInteger(assignedQuantity) || assignedQuantity <= 0) {
      return res.status(400).json({ message: 'Assigned quantity must be a positive whole number.' })
    }
    if (
      !Number.isInteger(completedQuantity) ||
      completedQuantity < 0 ||
      completedQuantity > assignedQuantity
    ) {
      return res.status(400).json({
        message: 'Completed quantity must be between 0 and assigned quantity.',
      })
    }
    if (!Number.isInteger(dailyCapacity) || dailyCapacity <= 0) {
      return res.status(400).json({ message: 'Daily capacity must be a positive whole number.' })
    }
    if (!startDate || !deliveryDate) {
      return res.status(400).json({ message: 'Valid start date and delivery date are required.' })
    }
    if (deliveryDate < startDate) {
      return res.status(400).json({ message: 'Delivery date cannot be earlier than start date.' })
    }
    if (!VALID_CONTRACT_STATUSES.has(status)) {
      return res.status(400).json({ message: 'Invalid contract status.' })
    }

    let explicitReqs = null
    if (Array.isArray(input.resourceRequirements)) {
      const normalized = normalizeRequirementsInput(
        input.resourceRequirements,
        assignedQuantity
      )
      if (normalized.error) {
        return res.status(400).json({ message: normalized.error })
      }
      explicitReqs = normalized.items
    }

    const saveProductRequirements = Boolean(input.saveProductRequirements)

    const created = await prisma.$transaction(async (tx) => {
      const [contractor, product] = await Promise.all([
        tx.contractor.findUnique({ where: { id: contractorId }, select: { id: true } }),
        tx.product.findUnique({ where: { id: productId }, select: { id: true } }),
      ])

      if (!contractor) {
        throw new HttpError(404, 'Selected contractor not found.')
      }
      if (!product) {
        throw new HttpError(404, 'Selected product not found.')
      }

      if (acceptedOrderId) {
        const acceptedOrder = await tx.acceptedOrder.findUnique({
          where: { id: acceptedOrderId },
          select: { id: true, orderCode: true, remainingQuantity: true },
        })
        if (!acceptedOrder) {
          throw new HttpError(404, 'Selected accepted order not found.')
        }

        const decremented = await tx.acceptedOrder.updateMany({
          where: {
            id: acceptedOrderId,
            remainingQuantity: { gte: assignedQuantity },
          },
          data: {
            remainingQuantity: { decrement: assignedQuantity },
          },
        })

        if (decremented.count === 0) {
          throw new HttpError(
            409,
            `Assigned quantity (${assignedQuantity}) exceeds remaining stock (${acceptedOrder.remainingQuantity}) for order ${acceptedOrder.orderCode}.`
          )
        }
      }

      let requirementsToDeduct = explicitReqs
      if (requirementsToDeduct === null) {
        const productReqs = await tx.productResourceRequirement.findMany({
          where: { productId },
          select: { resourceId: true, quantityPerUnit: true },
        })
        requirementsToDeduct = productReqs
          .map((r) => ({
            resourceId: r.resourceId,
            requiredQuantity: round3(Number(r.quantityPerUnit) * assignedQuantity),
            quantityPerUnit: Number(r.quantityPerUnit),
          }))
          .filter((r) => r.requiredQuantity > 0)
      } else if (saveProductRequirements && requirementsToDeduct.length > 0) {
        for (const reqItem of requirementsToDeduct) {
          const perUnit =
            reqItem.quantityPerUnit && reqItem.quantityPerUnit > 0
              ? reqItem.quantityPerUnit
              : Math.round((reqItem.requiredQuantity / assignedQuantity) * 10000) / 10000
          if (perUnit > 0) {
            await tx.productResourceRequirement.upsert({
              where: {
                productId_resourceId: { productId, resourceId: reqItem.resourceId },
              },
              create: {
                productId,
                resourceId: reqItem.resourceId,
                quantityPerUnit: perUnit,
              },
              update: {
                quantityPerUnit: perUnit,
              },
            })
          }
        }
      }

      const contractRow = await tx.contract.create({
        data: {
          contractCode,
          contractName,
          contractorId,
          productId,
          acceptedOrderId,
          assignedQuantity,
          completedQuantity,
          dailyCapacity,
          startDate,
          deliveryDate,
          status,
          remarks,
        },
      })

      if (requirementsToDeduct.length > 0) {
        await applyResourceAllocations(tx, contractRow.id, requirementsToDeduct, [])
      }

      return tx.contract.findUnique({
        where: { id: contractRow.id },
        include: {
          contractor: {
            select: { id: true, name: true, mobile: true, dailyCapacity: true },
          },
          product: {
            select: { id: true, productName: true, category: true },
          },
          acceptedOrder: {
            select: {
              id: true,
              orderCode: true,
              productId: true,
              productName: true,
              customerName: true,
              totalQuantity: true,
              remainingQuantity: true,
              expectedDeliveryDate: true,
            },
          },
          resourceAllocations: {
            include: {
              resource: {
                select: { id: true, name: true, category: true, unit: true },
              },
            },
          },
        },
      })
    })

    return res.status(201).json({
      success: true,
      message: 'Contract created successfully',
      data: created,
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message, ...err.extra })
    }
    if (err?.code === 'P2002') {
      return res.status(409).json({ message: 'Contract code already exists.' })
    }
    console.error('Error creating contract:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/update/:id', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params
    const input = req.body?.contract || req.body || {}

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.contract.findUnique({
        where: { id },
        include: { resourceAllocations: true },
      })
      if (!existing) {
        throw new HttpError(404, 'Contract not found.')
      }

      const updateData = {}

      if (input.contractCode !== undefined) {
        const code = String(input.contractCode).trim()
        if (!code) throw new HttpError(400, 'Contract code cannot be empty.')
        updateData.contractCode = code
      }

      if (input.contractName !== undefined) {
        const name = String(input.contractName).trim()
        if (!name) throw new HttpError(400, 'Contract name cannot be empty.')
        updateData.contractName = name
      }

      if (input.contractorId !== undefined) {
        const ctr = await tx.contractor.findUnique({
          where: { id: String(input.contractorId).trim() },
          select: { id: true },
        })
        if (!ctr) throw new HttpError(404, 'Selected contractor not found.')
        updateData.contractorId = ctr.id
      }

      const targetProductId =
        input.productId !== undefined ? String(input.productId).trim() : existing.productId
      if (input.productId !== undefined) {
        const prd = await tx.product.findUnique({
          where: { id: targetProductId },
          select: { id: true },
        })
        if (!prd) throw new HttpError(404, 'Selected product not found.')
        updateData.productId = prd.id
      }

      const nextAssigned =
        input.assignedQuantity !== undefined
          ? Number(input.assignedQuantity)
          : existing.assignedQuantity
      const nextCompleted =
        input.completedQuantity !== undefined
          ? Number(input.completedQuantity)
          : existing.completedQuantity

      if (!Number.isInteger(nextAssigned) || nextAssigned <= 0) {
        throw new HttpError(400, 'Assigned quantity must be a positive whole number.')
      }
      if (!Number.isInteger(nextCompleted) || nextCompleted < 0 || nextCompleted > nextAssigned) {
        throw new HttpError(400, 'Completed quantity must be between 0 and assigned quantity.')
      }
      updateData.assignedQuantity = nextAssigned
      updateData.completedQuantity = nextCompleted

      const targetAcceptedOrderId =
        input.acceptedOrderId !== undefined
          ? input.acceptedOrderId
            ? String(input.acceptedOrderId).trim()
            : null
          : existing.acceptedOrderId

      if (existing.acceptedOrderId === targetAcceptedOrderId && targetAcceptedOrderId) {
        const delta = nextAssigned - existing.assignedQuantity
        if (delta > 0) {
          const ao = await tx.acceptedOrder.findUnique({
            where: { id: targetAcceptedOrderId },
            select: { orderCode: true, remainingQuantity: true },
          })
          const dec = await tx.acceptedOrder.updateMany({
            where: {
              id: targetAcceptedOrderId,
              remainingQuantity: { gte: delta },
            },
            data: { remainingQuantity: { decrement: delta } },
          })
          if (dec.count === 0) {
            throw new HttpError(
              409,
              `Additional quantity (${delta}) exceeds remaining stock (${ao?.remainingQuantity ?? 0}) for order ${ao?.orderCode || ''}.`
            )
          }
        } else if (delta < 0) {
          await tx.acceptedOrder.update({
            where: { id: targetAcceptedOrderId },
            data: { remainingQuantity: { increment: Math.abs(delta) } },
          })
        }
      } else if (existing.acceptedOrderId !== targetAcceptedOrderId) {
        if (existing.acceptedOrderId) {
          await tx.acceptedOrder.update({
            where: { id: existing.acceptedOrderId },
            data: { remainingQuantity: { increment: existing.assignedQuantity } },
          })
        }
        if (targetAcceptedOrderId) {
          const ao = await tx.acceptedOrder.findUnique({
            where: { id: targetAcceptedOrderId },
            select: { id: true, orderCode: true, remainingQuantity: true },
          })
          if (!ao) {
            throw new HttpError(404, 'Selected accepted order not found.')
          }
          const dec = await tx.acceptedOrder.updateMany({
            where: {
              id: targetAcceptedOrderId,
              remainingQuantity: { gte: nextAssigned },
            },
            data: { remainingQuantity: { decrement: nextAssigned } },
          })
          if (dec.count === 0) {
            throw new HttpError(
              409,
              `Assigned quantity (${nextAssigned}) exceeds remaining stock (${ao.remainingQuantity}) for order ${ao.orderCode}.`
            )
          }
        }
        updateData.acceptedOrderId = targetAcceptedOrderId
      }

      if (Array.isArray(input.resourceRequirements)) {
        const normalized = normalizeRequirementsInput(
          input.resourceRequirements,
          nextAssigned
        )
        if (normalized.error) {
          throw new HttpError(400, normalized.error)
        }
        await applyResourceAllocations(
          tx,
          id,
          normalized.items,
          existing.resourceAllocations
        )
        if (Boolean(input.saveProductRequirements) && normalized.items.length > 0) {
          for (const reqItem of normalized.items) {
            const perUnit =
              reqItem.quantityPerUnit && reqItem.quantityPerUnit > 0
                ? reqItem.quantityPerUnit
                : Math.round((reqItem.requiredQuantity / nextAssigned) * 10000) / 10000
            if (perUnit > 0) {
              await tx.productResourceRequirement.upsert({
                where: {
                  productId_resourceId: {
                    productId: targetProductId,
                    resourceId: reqItem.resourceId,
                  },
                },
                create: {
                  productId: targetProductId,
                  resourceId: reqItem.resourceId,
                  quantityPerUnit: perUnit,
                },
                update: {
                  quantityPerUnit: perUnit,
                },
              })
            }
          }
        }
      } else if (
        nextAssigned !== existing.assignedQuantity &&
        existing.resourceAllocations.length > 0 &&
        existing.assignedQuantity > 0
      ) {
        const ratio = nextAssigned / existing.assignedQuantity
        const scaledItems = existing.resourceAllocations.map((a) => ({
          resourceId: a.resourceId,
          requiredQuantity: round3(Number(a.quantityDeducted) * ratio),
        }))
        await applyResourceAllocations(tx, id, scaledItems, existing.resourceAllocations)
      }

      if (input.dailyCapacity !== undefined) {
        const cap = Number(input.dailyCapacity)
        if (!Number.isInteger(cap) || cap <= 0) {
          throw new HttpError(400, 'Daily capacity must be a positive whole number.')
        }
        updateData.dailyCapacity = cap
      }

      const nextStart =
        input.startDate !== undefined ? parseDateValue(input.startDate) : existing.startDate
      const nextDelivery =
        input.deliveryDate !== undefined
          ? parseDateValue(input.deliveryDate)
          : existing.deliveryDate

      if (!nextStart || !nextDelivery) {
        throw new HttpError(400, 'Valid start date and delivery date are required.')
      }
      if (nextDelivery < nextStart) {
        throw new HttpError(400, 'Delivery date cannot be earlier than start date.')
      }
      updateData.startDate = nextStart
      updateData.deliveryDate = nextDelivery

      if (input.status !== undefined) {
        const status = String(input.status).trim()
        if (!VALID_CONTRACT_STATUSES.has(status)) {
          throw new HttpError(400, 'Invalid contract status.')
        }
        updateData.status = status
      }

      if (input.remarks !== undefined) {
        updateData.remarks = input.remarks ? String(input.remarks).trim() : null
      }

      return tx.contract.update({
        where: { id },
        data: updateData,
        include: {
          contractor: {
            select: { id: true, name: true, mobile: true, dailyCapacity: true },
          },
          product: {
            select: { id: true, productName: true, category: true },
          },
          acceptedOrder: {
            select: {
              id: true,
              orderCode: true,
              productId: true,
              productName: true,
              customerName: true,
              totalQuantity: true,
              remainingQuantity: true,
              expectedDeliveryDate: true,
            },
          },
          resourceAllocations: {
            include: {
              resource: {
                select: { id: true, name: true, category: true, unit: true },
              },
            },
          },
        },
      })
    })

    return res.status(200).json({
      success: true,
      message: 'Contract updated successfully',
      data: updated,
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ message: err.message, ...err.extra })
    }
    if (err?.code === 'P2002') {
      return res.status(409).json({ message: 'Contract code already exists.' })
    }
    console.error('Error updating contract:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
