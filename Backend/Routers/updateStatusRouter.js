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

async function handleQuotationDecision(req, res, targetStatus) {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized' })
  }

  const quotationId = req.body?.id || req.body?.targetId
  if (!quotationId || typeof quotationId !== 'string') {
    return res.status(400).json({ message: 'Quotation id is required' })
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const quotation = await tx.quotation.findUnique({
        where: { id: quotationId },
        include: {
          query: {
            include: { product: true },
          },
          order: true,
        },
      })

      if (!quotation || quotation.query.customerId !== decoded.userId) {
        return { errorStatus: 404, message: 'Quotation not found' }
      }

      if (quotation.query.status !== 'QUOTATION_RECEIVED') {
        return {
          errorStatus: 409,
          message: `Quotation is already processed (${quotation.query.status})`,
        }
      }

      const updatedQuery = await tx.query.update({
        where: { id: quotation.queryId },
        data: { status: targetStatus },
      })

      let order = quotation.order
      if (targetStatus === 'QUOTATION_ACCEPTED' && !order) {
        const suffix = Date.now().toString().slice(-6)
        order = await tx.order.create({
          data: {
            orderCode: `ORD-${new Date().getUTCFullYear()}-${suffix}`,
            queryId: quotation.queryId,
            quotationId: quotation.id,
            customerId: decoded.userId,
            productName: quotation.query.product?.productName || 'Custom Garment',
            quantity: quotation.query.quantity,
            fabricComposition: quotation.query.fabricComposition,
            gsm: quotation.query.gsm,
            sizes: quotation.query.sizes,
            colors: quotation.query.colors,
            quotedUnitPrice: quotation.quotedUnitPrice,
            totalAmount: quotation.totalQuotedPrice,
            expectedDeliveryDate: quotation.expectedDeliveryDate,
            advanceAmount: 0,
            balanceAmount: quotation.totalQuotedPrice,
            status: 'ORDER_CONFIRMED',
          },
        })
      }

      return {
        errorStatus: null,
        data: {
          quotationId: quotation.id,
          queryId: quotation.queryId,
          status: updatedQuery.status,
          order,
        },
      }
    })

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ message: result.message })
    }

    return res.status(200).json({
      message:
        targetStatus === 'QUOTATION_ACCEPTED'
          ? 'Quotation accepted and order confirmed'
          : 'Quotation rejected',
      data: result.data,
    })
  } catch (err) {
    console.error('Quotation status update error:', err)
    return res.status(500).json({ message: 'Server error' })
  }
}

router.patch('/status', (req, res) =>
  handleQuotationDecision(req, res, 'QUOTATION_ACCEPTED')
)

router.patch('/status/reject', (req, res) =>
  handleQuotationDecision(req, res, 'QUOTATION_REJECTED')
)

export default router
