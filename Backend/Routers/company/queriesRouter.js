import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../../src/config/db.js'

const router = express.Router()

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

router.get('/getall', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const queries = await prisma.query.findMany({
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phoneNumber: true,
            customerProfile: {
              select: {
                customerType: true,
                shippingAddress: true,
                billingAddress: true,
              },
            },
          },
        },
        product: {
          select: {
            id: true,
            productName: true,
            category: true,
            fabric: true,
            gsm: true,
          },
        },
        quotation: true,
      },
      orderBy: { submittedAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched customer queries',
      data: queries,
    })
  } catch (err) {
    console.error('Error fetching company queries:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

function round3(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round(num * 1000) / 1000
}

function toISODate(date) {
  return date.toISOString().slice(0, 10)
}

function formatReadableDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

router.post('/:id/analyse', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params

    const query = await prisma.query.findUnique({
      where: { id },
      include: {
        product: {
          select: {
            id: true,
            productName: true,
          },
        },
      },
    })

    if (!query) {
      return res.status(404).json({ message: 'Customer query not found.' })
    }

    const now = new Date()
    const todayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    )
    const requestedDate = new Date(query.proposedDeliveryDate)
    const overlapEnd = !Number.isNaN(requestedDate.getTime()) && requestedDate >= todayUtc
      ? requestedDate
      : todayUtc

    const [productReqs, rawMaterials, machines, contractors, ongoingContracts] =
      await Promise.all([
        prisma.productResourceRequirement.findMany({
          where: { productId: query.productId },
          include: {
            resource: {
              select: {
                id: true,
                name: true,
                category: true,
                unit: true,
                currentStock: true,
                reservedStock: true,
                dailyCapacity: true,
                isActive: true,
              },
            },
          },
          orderBy: { resource: { name: 'asc' } },
        }),
        prisma.resource.findMany({
          where: { category: 'RAW_MATERIAL', isActive: true },
          select: {
            id: true,
            name: true,
            unit: true,
            currentStock: true,
            reservedStock: true,
          },
          orderBy: { name: 'asc' },
        }),
        prisma.resource.findMany({
          where: { category: 'MACHINE', isActive: true },
          select: {
            id: true,
            name: true,
            unit: true,
            currentStock: true,
            reservedStock: true,
            dailyCapacity: true,
          },
          orderBy: { name: 'asc' },
        }),
        prisma.contractor.findMany({
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            dailyCapacity: true,
          },
          orderBy: { name: 'asc' },
        }),
        prisma.contract.findMany({
          where: {
            status: {
              in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PARTIALLY_COMPLETED'],
            },
            startDate: { lte: overlapEnd },
            deliveryDate: { gte: todayUtc },
          },
          select: {
            contractorId: true,
            dailyCapacity: true,
          },
        }),
      ])

    const qty = Number(query.quantity) || 0
    const blockers = []

    // 1. Verify raw material / workforce & machine requirements from product_resource_requirements
    const requirementBreakdown = []
    const shortages = []
    const machineShortages = []
    const matchedMaterialSummary = []
    const matchedMachineSummary = []

    let resourcesOk = true
    let machineReqBlocked = false

    for (const reqItem of productReqs) {
      const resRow = reqItem.resource
      if (!resRow) continue

      const perUnit = Number(reqItem.quantityPerUnit) || 0
      const needed = round3(perUnit * qty)
      const available = Math.max(
        0,
        round3(Number(resRow.currentStock ?? 0) - Number(resRow.reservedStock ?? 0))
      )
      const ok = Boolean(resRow.isActive) && available + 1e-9 >= needed
      const shortfall = ok ? 0 : round3(needed - available)

      requirementBreakdown.push({
        resourceId: resRow.id,
        name: resRow.name,
        category: resRow.category,
        unit: resRow.unit,
        quantityPerUnit: perUnit,
        needed,
        available,
        shortfall,
        ok,
        isActive: resRow.isActive,
      })

      if (resRow.category === 'MACHINE') {
        if (!ok) {
          machineReqBlocked = true
          machineShortages.push({
            resourceId: resRow.id,
            name: resRow.name,
            unit: resRow.unit,
            needed,
            available,
            shortfall,
          })
        } else {
          matchedMachineSummary.push(
            `${resRow.name}: ${needed.toLocaleString('en-IN')} / ${available.toLocaleString('en-IN')} ${resRow.unit}`
          )
        }
      } else {
        if (!ok) {
          resourcesOk = false
          shortages.push({
            resourceId: resRow.id,
            name: resRow.name,
            unit: resRow.unit,
            needed,
            available,
            shortfall,
          })
        } else {
          matchedMaterialSummary.push(
            `${resRow.name}: ${needed.toLocaleString('en-IN')} / ${available.toLocaleString('en-IN')} ${resRow.unit}`
          )
        }
      }
    }

    let resourceStatus = ''
    if (productReqs.length > 0) {
      if (!resourcesOk) {
        const detail = shortages
          .map(
            (s) =>
              `${s.name} (needed ${s.needed} ${s.unit}, available ${s.available} ${s.unit}, short by ${s.shortfall} ${s.unit})`
          )
          .join('; ')
        resourceStatus = `Insufficient resources: ${detail}.`
        blockers.push(`Insufficient resources: ${detail}`)
      } else {
        resourceStatus =
          matchedMaterialSummary.length > 0
            ? `All required materials available (${matchedMaterialSummary.join(', ')}).`
            : `All product resource requirements satisfied for ${qty.toLocaleString('en-IN')} pcs.`
      }
    } else {
      const positiveMaterials = rawMaterials
        .map((m) => ({
          ...m,
          available: Math.max(
            0,
            round3(Number(m.currentStock ?? 0) - Number(m.reservedStock ?? 0))
          ),
        }))
        .filter((m) => m.available > 0)

      if (positiveMaterials.length === 0) {
        resourcesOk = false
        resourceStatus = 'No active raw material resources with available stock found.'
        blockers.push('No active raw material resources with available stock')
      } else {
        const listStr = positiveMaterials
          .slice(0, 3)
          .map((m) => `${m.name}: ${m.available.toLocaleString('en-IN')} ${m.unit}`)
          .join(', ')
        resourceStatus = `Raw materials available (${listStr}).`
      }
    }

    // 2. Verify machine availability, daily capacity & machine product requirements
    let machineDailyCapacity = 0
    for (const m of machines) {
      const cap = Number(m.dailyCapacity ?? 0)
      if (Number.isFinite(cap) && cap > 0) {
        machineDailyCapacity += cap
      }
    }

    const machinesOk =
      machines.length > 0 && machineDailyCapacity > 0 && !machineReqBlocked
    let machineStatus = ''
    if (machines.length === 0) {
      machineStatus = 'No active machines registered in Resources.'
      blockers.push('No active machines available in Resources')
    } else if (machineDailyCapacity <= 0) {
      machineStatus = `${machines.length} active machine(s) found, but daily capacity is 0 pcs/day.`
      blockers.push('Active machines have 0 daily production capacity configured')
    } else if (machineReqBlocked) {
      const mDetail = machineShortages
        .map(
          (s) =>
            `${s.name} (needed ${s.needed} ${s.unit}, available ${s.available} ${s.unit}, short by ${s.shortfall} ${s.unit})`
        )
        .join('; ')
      machineStatus = `Insufficient machines: ${mDetail}.`
      blockers.push(`Insufficient machines: ${mDetail}`)
    } else {
      machineStatus =
        matchedMachineSummary.length > 0
          ? `${machines.length} active machine(s) available (${Math.round(machineDailyCapacity).toLocaleString('en-IN')} pcs/day; ${matchedMachineSummary.join(', ')}).`
          : `${machines.length} active machine(s) available (total capacity ${Math.round(machineDailyCapacity).toLocaleString('en-IN')} pcs/day).`
    }

    // 3. Verify available contractor capacity (accounting for overlapping active contracts)
    const busyByContractor = new Map()
    for (const c of ongoingContracts) {
      busyByContractor.set(
        c.contractorId,
        (busyByContractor.get(c.contractorId) || 0) + (Number(c.dailyCapacity) || 0)
      )
    }

    let totalContractorCapacity = 0
    let contractorDailyCapacity = 0
    let availableContractorCount = 0
    for (const ctr of contractors) {
      const cap = Number(ctr.dailyCapacity) || 0
      const busy = busyByContractor.get(ctr.id) || 0
      const freeCap = Math.max(0, cap - busy)
      totalContractorCapacity += cap
      contractorDailyCapacity += freeCap
      if (freeCap > 0) availableContractorCount += 1
    }

    const contractorsOk = contractors.length > 0 && contractorDailyCapacity > 0
    let contractorStatus = ''
    if (contractors.length === 0) {
      contractorStatus = 'No active contractors available.'
      blockers.push('No active contractors registered')
    } else if (totalContractorCapacity <= 0) {
      contractorStatus = `${contractors.length} contractor(s) found with 0 daily capacity.`
      blockers.push('Contractors have 0 daily capacity')
    } else if (contractorDailyCapacity <= 0) {
      contractorStatus = `All ${contractors.length} active contractor(s) (${totalContractorCapacity.toLocaleString('en-IN')} pcs/day) are booked on ongoing contracts.`
      blockers.push('All active contractors are currently booked on ongoing contracts')
    } else {
      contractorStatus = `${availableContractorCount} of ${contractors.length} active contractor(s) available (${contractorDailyCapacity.toLocaleString('en-IN')} pcs/day free capacity).`
    }

    // 4. Verify timeline against effective capacity
    const effectiveDailyCapacity =
      machinesOk && contractorsOk
        ? Math.min(machineDailyCapacity, contractorDailyCapacity)
        : contractorsOk
          ? contractorDailyCapacity
          : machinesOk
            ? machineDailyCapacity
            : 0

    const daysAvailable = !Number.isNaN(requestedDate.getTime())
      ? Math.ceil((requestedDate.getTime() - todayUtc.getTime()) / (1000 * 60 * 60 * 24))
      : 0

    const daysNeeded =
      effectiveDailyCapacity > 0 ? Math.max(1, Math.ceil(qty / effectiveDailyCapacity)) : null
    const timelineOk =
      daysNeeded !== null && !Number.isNaN(requestedDate.getTime()) && daysAvailable >= daysNeeded

    let suggestedDateObj = requestedDate
    if (daysNeeded !== null) {
      const earliestObj = new Date(todayUtc.getTime() + daysNeeded * 24 * 60 * 60 * 1000)
      suggestedDateObj =
        timelineOk && !Number.isNaN(requestedDate.getTime()) ? requestedDate : earliestObj
    } else if (Number.isNaN(suggestedDateObj.getTime())) {
      suggestedDateObj = todayUtc
    }

    if (daysNeeded !== null && !timelineOk) {
      blockers.push(
        `Delivery timeline too tight: customer requested delivery in ${Math.max(0, daysAvailable)} day(s), while ${qty.toLocaleString('en-IN')} pcs needs ${daysNeeded} day(s) at ${Math.round(effectiveDailyCapacity).toLocaleString('en-IN')} pcs/day (earliest ${formatReadableDate(suggestedDateObj)})`
      )
    }

    const canFulfill = resourcesOk && machinesOk && contractorsOk && timelineOk
    const suggestedDeliveryDate = toISODate(suggestedDateObj)

    const reason = canFulfill
      ? `Feasible: Required resources from product BOM, ${availableContractorCount} contractor(s), and ${machines.length} machine(s) are available to produce ${qty.toLocaleString('en-IN')} pcs in ~${daysNeeded} day(s) by ${formatReadableDate(suggestedDateObj)}.`
      : `Cannot fulfill query: ${blockers.join('; ')}.`

    return res.status(200).json({
      success: true,
      data: {
        canFulfill,
        resourceStatus,
        contractorStatus,
        machineStatus,
        suggestedDeliveryDate,
        reason,
        requirementBreakdown,
        checks: {
          resources: {
            ok: resourcesOk,
            summary: resourceStatus,
            shortages,
          },
          contractors: {
            ok: contractorsOk,
            count: availableContractorCount,
            totalCount: contractors.length,
            dailyCapacity: contractorDailyCapacity,
            totalCapacity: totalContractorCapacity,
            summary: contractorStatus,
          },
          machines: {
            ok: machinesOk,
            count: machines.length,
            dailyCapacity: round3(machineDailyCapacity),
            shortages: machineShortages,
            summary: machineStatus,
          },
          timeline: {
            ok: timelineOk,
            daysNeeded,
            daysAvailable,
            effectiveDailyCapacity: round3(effectiveDailyCapacity),
            suggestedDeliveryDate,
          },
        },
      },
    })
  } catch (err) {
    console.error('Error analysing customer query:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.post('/:id/quotation', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params
    const {
      expectedDeliveryDate: rawDate,
      quotedUnitPrice: rawUnitPrice,
      companyRemarks,
    } = req.body || {}

    const unitPrice = Number(rawUnitPrice)
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({ message: 'Quoted unit price must be greater than 0.' })
    }

    const dateStr = String(rawDate || '').trim()
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
      ? new Date(`${dateStr}T00:00:00.000Z`)
      : new Date(dateStr)
    if (!dateStr || Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Valid expected delivery date is required.' })
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingQuery = await tx.query.findUnique({
        where: { id },
        select: { id: true, quantity: true, status: true },
      })

      if (!existingQuery) {
        return { errorStatus: 404, message: 'Customer query not found.' }
      }

      if (
        existingQuery.status === 'QUOTATION_ACCEPTED' ||
        existingQuery.status === 'QUOTATION_REJECTED'
      ) {
        return {
          errorStatus: 409,
          message: `Cannot modify quotation because query is already ${existingQuery.status}.`,
        }
      }

      const totalQuotedPrice =
        Math.round(unitPrice * existingQuery.quantity * 100) / 100
      const remarks = companyRemarks ? String(companyRemarks).trim() : null

      const quotation = await tx.quotation.upsert({
        where: { queryId: id },
        create: {
          queryId: id,
          quotedUnitPrice: unitPrice,
          totalQuotedPrice,
          expectedDeliveryDate: parsedDate,
          companyRemarks: remarks,
        },
        update: {
          quotedUnitPrice: unitPrice,
          totalQuotedPrice,
          expectedDeliveryDate: parsedDate,
          companyRemarks: remarks,
          respondedAt: new Date(),
        },
      })

      const updatedQuery = await tx.query.update({
        where: { id },
        data: { status: 'QUOTATION_RECEIVED' },
      })

      return {
        errorStatus: null,
        data: {
          query: updatedQuery,
          quotation,
        },
      }
    })

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ message: result.message })
    }

    return res.status(200).json({
      success: true,
      message: 'Quotation sent successfully',
      data: result.data,
    })
  } catch (err) {
    console.error('Error sending quotation:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
