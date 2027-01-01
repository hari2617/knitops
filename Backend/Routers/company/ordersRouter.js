import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../../src/config/db.js'

const router = express.Router()

const VALID_ORDER_STATUSES = new Set([
  'ORDER_CONFIRMED',
  'IN_PRODUCTION',
  'QUALITY_CHECK',
  'SHIPPED',
  'DELIVERED',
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

router.get('/getall', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const orders = await prisma.order.findMany({
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phoneNumber: true,
          },
        },
        query: {
          select: {
            id: true,
            queryCode: true,
            productId: true,
            product: {
              select: {
                id: true,
                productName: true,
                category: true,
              },
            },
          },
        },
        quotation: {
          select: {
            id: true,
            companyRemarks: true,
            respondedAt: true,
          },
        },
        acceptedOrder: {
          select: {
            id: true,
            orderCode: true,
            totalQuantity: true,
            remainingQuantity: true,
            acceptedAt: true,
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
    console.error('Error fetching company orders:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/update-status/:id', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params
    const status = String(req.body?.status || '').trim()

    if (!VALID_ORDER_STATUSES.has(status)) {
      return res.status(400).json({ message: 'Invalid order status.' })
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              phoneNumber: true,
            },
          },
          query: {
            select: {
              id: true,
              queryCode: true,
              productId: true,
            },
          },
          acceptedOrder: true,
        },
      })

      if (!existing) {
        return { errorStatus: 404, message: 'Order not found.' }
      }

      const updatedOrder = await tx.order.update({
        where: { id },
        data: { status },
      })

      let acceptedOrder = existing.acceptedOrder
      if (status === 'ORDER_CONFIRMED' && !acceptedOrder) {
        acceptedOrder = await tx.acceptedOrder.create({
          data: {
            orderId: existing.id,
            orderCode: existing.orderCode,
            productId: existing.query?.productId || null,
            productName: existing.productName,
            customerName: existing.customer?.name || 'Customer',
            totalQuantity: existing.quantity,
            remainingQuantity: existing.quantity,
            expectedDeliveryDate: existing.expectedDeliveryDate,
          },
        })
      }

      return {
        errorStatus: null,
        data: {
          ...updatedOrder,
          customer: existing.customer,
          query: existing.query,
          acceptedOrder,
        },
      }
    })

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ message: result.message })
    }

    return res.status(200).json({
      success: true,
      message:
        status === 'ORDER_CONFIRMED'
          ? 'Order confirmed and added to Accepted Orders.'
          : 'Order status updated.',
      data: result.data,
    })
  } catch (err) {
    console.error('Error updating order status:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
