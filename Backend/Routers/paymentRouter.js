import crypto from 'crypto'
import express from 'express'
import jwt from 'jsonwebtoken'
import razorpay from '../config/razorpay.js'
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

function formatCategory(category) {
  if (!category) return 'Knitwear'
  return category
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('-')
}

router.get('/advpreprocess/:id', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({ message: 'Unauthorized. Please log in.' })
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

    const allowedPendingStatuses = ['QUOTATION_RECEIVED', 'QUERY_SENT', 'UNDER_REVIEW']
    if (!allowedPendingStatuses.includes(quotation.query.status)) {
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

router.post('/adv', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in.',
    })
  }

  try {
    const { quotationId } = req.body

    if (!quotationId) {
      return res.status(400).json({
        success: false,
        message: 'Quotation ID is required',
      })
    }

    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        query: {
          include: {
            product: true,
            customer: {
              select: {
                name: true,
                phoneNumber: true,
              },
            },
          },
        },
      },
    })

    if (!quotation || !quotation.query) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found.',
      })
    }

    if (quotation.query.customerId !== decoded.userId) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this quotation.',
      })
    }

    const allowedPendingStatuses = ['QUOTATION_RECEIVED', 'QUERY_SENT', 'UNDER_REVIEW']
    if (!allowedPendingStatuses.includes(quotation.query.status)) {
      return res.status(409).json({
        success: false,
        message: `This quotation has already been processed (${quotation.query.status}).`,
      })
    }

    // Calculate 30% advance in paise (minimum ₹1 = 100 paise)
    const totalAmount = Number(quotation.totalQuotedPrice)
    const advanceAmt = Number((totalAmount * 0.3).toFixed(2))
    const amountInPaise = Math.round(advanceAmt * 100)

    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Advance payment amount must be at least ₹1.',
      })
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `adv_${quotation.query.queryCode || Date.now()}`.slice(0, 40),
      notes: {
        quotationId: quotation.id,
        queryId: quotation.query.id,
        customerId: decoded.userId,
      },
    })

    return res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
      quotationId: quotation.id,
      customerName: quotation.query.customer?.name || '',
      customerPhone: quotation.query.customer?.phoneNumber || '',
    })
  } catch (error) {
    console.error('Razorpay Order Creation Failed:', {
      statusCode: error?.statusCode,
      code: error?.error?.code,
      description: error?.error?.description,
      reason: error?.error?.reason,
      source: error?.error?.source,
      step: error?.error?.step,
    })

    return res.status(500).json({
      success: false,
      message: 'Unable to create payment order',
    })
  }
})

router.post('/verify', async (req, res) => {
  const decoded = getAuthenticatedUser(req)
  if (!decoded?.userId) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in.',
    })
  }

  const {
    quotationId,
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature,
  } = req.body || {}

  if (!quotationId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return res.status(400).json({
      success: false,
      message: 'Missing payment verification details.',
    })
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex')

  const expectedBuf = Buffer.from(expectedSignature, 'utf8')
  const receivedBuf = Buffer.from(String(razorpaySignature), 'utf8')

  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid payment signature.',
    })
  }

  try {
    const rzpOrder = await razorpay.orders.fetch(razorpayOrderId)
    if (
      rzpOrder?.notes?.quotationId &&
      rzpOrder.notes.quotationId !== quotationId
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment order does not match this quotation.',
      })
    }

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

      if (!quotation || !quotation.query || quotation.query.customerId !== decoded.userId) {
        return { errorStatus: 404, message: 'Quotation not found.' }
      }

      if (quotation.order) {
        return { errorStatus: null, order: quotation.order }
      }

      const allowedPendingStatuses = ['QUOTATION_RECEIVED', 'QUERY_SENT', 'UNDER_REVIEW']
      if (!allowedPendingStatuses.includes(quotation.query.status)) {
        return {
          errorStatus: 409,
          message: `Quotation is already processed (${quotation.query.status}).`,
        }
      }

      const totalAmount = Number(quotation.totalQuotedPrice)
      const advanceAmount = Number((totalAmount * 0.3).toFixed(2))
      const balanceAmount = Number((totalAmount - advanceAmount).toFixed(2))

      await tx.query.update({
        where: { id: quotation.queryId },
        data: { status: 'QUOTATION_ACCEPTED' },
      })

      const suffix = Date.now().toString().slice(-6)
      const createdOrder = await tx.order.create({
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
          advanceAmount,
          advancePaidAmount: advanceAmount,
          balanceAmount,
          status: 'ORDER_CONFIRMED',
        },
      })

      return { errorStatus: null, order: createdOrder }
    })

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.message,
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Advance payment verified and order confirmed.',
      order: result.order,
    })
  } catch (err) {
    console.error('Razorpay Verification Failed:', {
      statusCode: err?.statusCode,
      code: err?.error?.code,
      description: err?.error?.description || err?.message,
    })
    return res.status(500).json({
      success: false,
      message: 'Unable to verify payment.',
    })
  }
})

export default router
