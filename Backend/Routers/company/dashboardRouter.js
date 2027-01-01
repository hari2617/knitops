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
    select: {
      id: true,
      name: true,
      phoneNumber: true,
      type: true,
    },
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

router.get('/', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const [queries, orders, contracts, productsCount, resourcesCount, acceptedOrdersCount] =
      await Promise.all([
        prisma.query.findMany({
          select: {
            id: true,
            queryCode: true,
            status: true,
            quantity: true,
            submittedAt: true,
            updatedAt: true,
            product: { select: { productName: true } },
            customer: { select: { name: true } },
            quotation: { select: { id: true, respondedAt: true } },
          },
          orderBy: { submittedAt: 'desc' },
        }),
        prisma.order.findMany({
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
            customer: { select: { name: true } },
            query: { select: { queryCode: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.contract.findMany({
          select: {
            id: true,
            contractCode: true,
            contractName: true,
            status: true,
            assignedQuantity: true,
            completedQuantity: true,
            deliveryDate: true,
            createdAt: true,
            contractor: { select: { name: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.product.count({ where: { isActive: true } }),
        prisma.resource.count({ where: { isActive: true } }),
        prisma.acceptedOrder.count({ where: { remainingQuantity: { gt: 0 } } }),
      ])

    return res.status(200).json({
      message: 'Successfully fetched company dashboard data',
      data: {
        user,
        queries,
        orders,
        contracts,
        counts: {
          products: productsCount,
          resources: resourcesCount,
          acceptedOrdersOpen: acceptedOrdersCount,
        },
      },
    })
  } catch (err) {
    console.error('Error fetching company dashboard data:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
