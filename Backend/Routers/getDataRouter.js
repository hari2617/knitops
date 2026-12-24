import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../src/config/db.js'

const router = express.Router()

function getAuthenticatedUser(req) {
  const token = req.cookies?.token
  if (!token) return null
  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return null
  }
}

router.get('/queries', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const queries = await prisma.query.findMany({
      where: { customerId: decoded.userId },
      include: {
        product: {
          select: {
            productName: true,
            category: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched queries',
      data: queries,
    })
  } catch (err) {
    console.error('Error fetching queries:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.get('/quotations', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const quotations = await prisma.quotation.findMany({
      where: {
        query: {
          customerId: decoded.userId,
        },
      },
      include: {
        query: {
          include: {
            product: {
              select: {
                productName: true,
                category: true,
              },
            },
          },
        },
      },
      orderBy: { respondedAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched quotations',
      data: quotations,
    })
  } catch (err) {
    console.error('Error fetching quotations:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.get('/orders', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const orders = await prisma.order.findMany({
      where: { customerId: decoded.userId },
      include: {
        customer: {
          select: {
            name: true,
          },
        },
        query: {
          select: {
            queryCode: true,
            product: {
              select: {
                productName: true,
                category: true,
                imageUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched orders',
      data: orders,
    })
  } catch (err) {
    console.error('Error fetching orders:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
