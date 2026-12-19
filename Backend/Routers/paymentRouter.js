import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../src/config/db.js'

const router = express.Router()

function formatCategory(category) {
  if (!category) return 'Knitwear'
  return category
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('-')
}

router.get('/advpreprocess/:id', async (req, res) => {
  const token = req.cookies?.token
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }

  const quotationId = req.params.id
  if (!quotationId) {
    return res.status(400).json({ message: 'Quotation id is required.' })
  }

  try {
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        query: {
          include: {
            product: true,
          },
        },
      },
    })

    if (!quotation || !quotation.query) {
      return res.status(404).json({ message: 'Quotation not found.' })
    }

    if (quotation.query.customerId !== decoded.userId) {
      return res.status(403).json({ message: 'You do not have access to this quotation.' })
    }

    if (quotation.query.status !== 'QUOTATION_RECEIVED') {
      return res.status(409).json({
        message: `This quotation has already been processed (${quotation.query.status}).`,
      })
    }

    const totalAmount = Number(quotation.totalQuotedPrice)
    const advanceAmount = Number((totalAmount * 0.3).toFixed(2))
    const remainingBalance = Number((totalAmount - advanceAmount).toFixed(2))

    const fabric = quotation.query.fabricComposition || quotation.query.product?.fabric || 'Cotton'
    const gsm = quotation.query.gsm ?? quotation.query.product?.gsm
    const fabricAndGsm = gsm ? `${fabric} • ${gsm} GSM` : fabric

    return res.status(200).json({
      message: 'Advance payment details calculated',
      data: {
        quotationId: quotation.id,
        queryId: quotation.query.id,
        queryCode: quotation.query.queryCode,
        productName: quotation.query.product?.productName || 'Custom Garment',
        category: formatCategory(quotation.query.product?.category),
        fabricAndGsm,
        quantity: quotation.query.quantity,
        quantityText: `${quotation.query.quantity.toLocaleString('en-IN')} pieces`,
        expectedDelivery: quotation.expectedDeliveryDate,
        totalAmount,
        advancePercentage: 30,
        advanceAmount,
        remainingBalance,
        status: quotation.query.status,
      },
    })
  } catch (err) {
    console.error('Advance payment preprocess error:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
