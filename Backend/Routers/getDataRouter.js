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

router.get('/dashboard', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        phoneNumber: true,
        type: true,
        customerProfile: {
          select: {
            customerType: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(401).json({ message: 'User account not found.' })
    }

    if (user.type === 'COMPANY') {
      return res.status(403).json({ message: 'Access denied for company accounts.' })
    }

    const [queries, quotations, orders] = await Promise.all([
      prisma.query.findMany({
        where: { customerId: decoded.userId },
        select: {
          id: true,
          queryCode: true,
          status: true,
          quantity: true,
          submittedAt: true,
          updatedAt: true,
          product: {
            select: {
              productName: true,
              category: true,
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
      }),
      prisma.quotation.findMany({
        where: {
          query: {
            customerId: decoded.userId,
          },
        },
        select: {
          id: true,
          respondedAt: true,
          totalQuotedPrice: true,
          expectedDeliveryDate: true,
          query: {
            select: {
              queryCode: true,
              status: true,
              product: {
                select: {
                  productName: true,
                },
              },
            },
          },
        },
        orderBy: { respondedAt: 'desc' },
      }),
      prisma.order.findMany({
        where: { customerId: decoded.userId },
        select: {
          id: true,
          orderCode: true,
          status: true,
          productName: true,
          quantity: true,
          totalAmount: true,
          expectedDeliveryDate: true,
          shippedAt: true,
          deliveredAt: true,
          createdAt: true,
          updatedAt: true,
          query: {
            select: {
              queryCode: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    return res.status(200).json({
      message: 'Successfully fetched dashboard data',
      data: {
        user: {
          id: user.id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          type: user.type,
          customerType: user.customerProfile?.customerType || 'INDIVIDUAL',
        },
        queries,
        quotations,
        orders,
      },
    })
  } catch (err) {
    console.error('Error fetching dashboard data:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.get('/products', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched products',
      data: products,
    })
  } catch (err) {
    console.error('Error fetching products:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
