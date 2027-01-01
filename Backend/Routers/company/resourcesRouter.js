import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../../src/config/db.js'

const router = express.Router()

const CATEGORY_TO_ENUM = {
  'Raw Material': 'RAW_MATERIAL',
  RAW_MATERIAL: 'RAW_MATERIAL',
  Machine: 'MACHINE',
  MACHINE: 'MACHINE',
  Workforce: 'WORKFORCE',
  WORKFORCE: 'WORKFORCE',
}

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

function parseNonNegativeNumber(val, fallback = 0) {
  if (val === '' || val === null || val === undefined) return fallback
  const num = Number(val)
  if (!Number.isFinite(num) || num < 0) return null
  return num
}

router.get('/getall', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const resources = await prisma.resource.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched resources',
      data: resources,
    })
  } catch (err) {
    console.error('Error fetching company resources:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.post('/create', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const input = req.body?.newResource || req.body || {}
    const name = String(input.resourceName || input.name || '').trim()
    const mappedCategory = CATEGORY_TO_ENUM[String(input.category || '').trim()]
    const unit = String(input.unit || '').trim()
    const currentStock = parseNonNegativeNumber(input.currentStock, 0)
    const reservedStock = parseNonNegativeNumber(input.reservedStock, 0)
    const minimumStock = parseNonNegativeNumber(input.minimumStock, 0)
    const dailyCapacity = parseNonNegativeNumber(input.dailyCapacity, 0)
    const isActive = input.isActive !== undefined ? Boolean(input.isActive) : true

    if (!name) {
      return res.status(400).json({ message: 'Resource name is required.' })
    }
    if (!mappedCategory) {
      return res.status(400).json({ message: 'Invalid resource category.' })
    }
    if (!unit) {
      return res.status(400).json({ message: 'Unit is required.' })
    }
    if (
      currentStock === null ||
      reservedStock === null ||
      minimumStock === null ||
      dailyCapacity === null
    ) {
      return res.status(400).json({ message: 'Stock and capacity values must be 0 or greater.' })
    }

    const createdResource = await prisma.resource.create({
      data: {
        name,
        category: mappedCategory,
        unit,
        currentStock,
        reservedStock,
        minimumStock,
        dailyCapacity,
        isActive,
      },
    })

    return res.status(201).json({
      success: true,
      message: 'Resource added successfully',
      data: createdResource,
    })
  } catch (err) {
    console.error('Error creating resource:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/update/:id', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params
    const existing = await prisma.resource.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({ message: 'Resource not found.' })
    }

    const input = req.body?.resource || req.body || {}
    const updateData = {}

    if (input.resourceName !== undefined || input.name !== undefined) {
      const name = String(input.resourceName ?? input.name).trim()
      if (!name) {
        return res.status(400).json({ message: 'Resource name cannot be empty.' })
      }
      updateData.name = name
    }

    if (input.category !== undefined) {
      const mapped = CATEGORY_TO_ENUM[String(input.category).trim()]
      if (!mapped) {
        return res.status(400).json({ message: 'Invalid resource category.' })
      }
      updateData.category = mapped
    }

    if (input.unit !== undefined) {
      const unit = String(input.unit).trim()
      if (!unit) {
        return res.status(400).json({ message: 'Unit cannot be empty.' })
      }
      updateData.unit = unit
    }

    for (const field of ['currentStock', 'reservedStock', 'minimumStock', 'dailyCapacity']) {
      if (input[field] !== undefined) {
        const parsed = parseNonNegativeNumber(input[field], 0)
        if (parsed === null) {
          return res.status(400).json({ message: `${field} must be 0 or greater.` })
        }
        updateData[field] = parsed
      }
    }

    if (input.isActive !== undefined) {
      updateData.isActive = Boolean(input.isActive)
    }

    const updatedResource = await prisma.resource.update({
      where: { id },
      data: updateData,
    })

    return res.status(200).json({
      success: true,
      message: 'Resource updated successfully',
      data: updatedResource,
    })
  } catch (err) {
    console.error('Error updating resource:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
