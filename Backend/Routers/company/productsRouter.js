import express from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../../src/config/db.js'

const router = express.Router()

const CATEGORY_TO_ENUM = {
  'T-Shirts': 'T_SHIRT',
  T_SHIRT: 'T_SHIRT',
  'Polo Shirts': 'POLO',
  POLO: 'POLO',
  Sweatshirts: 'SWEATSHIRT',
  SWEATSHIRT: 'SWEATSHIRT',
  Hoodies: 'HOODIE',
  HOODIE: 'HOODIE',
  Others: 'OTHER',
  OTHER: 'OTHER',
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

router.get('/getall', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return res.status(200).json({
      message: 'Successfully fetched products',
      data: products,
    })
  } catch (err) {
    console.error('Error fetching company products:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.post('/updateProduct', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const input = req.body?.newProduct || req.body || {}
    const productName = String(input.productName || input.name || '').trim()
    const description = String(input.description || '').trim()
    const mappedCategory = CATEGORY_TO_ENUM[String(input.category || '').trim()]
    const fabric = String(input.fabric || '100% Cotton').trim()
    const gsm = Number(input.gsm)
    const moq = Number(input.moq)
    const price = Number(input.price)
    const sizes =
      Array.isArray(input.sizes) && input.sizes.length > 0
        ? input.sizes.map((s) => String(s).trim()).filter(Boolean)
        : ['S', 'M', 'L', 'XL', 'XXL']
    const isActive = input.isActive !== undefined ? Boolean(input.isActive) : true
    const rawImageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : ''
    const imageUrl = rawImageUrl && !rawImageUrl.startsWith('blob:') ? rawImageUrl : null

    if (!productName) {
      return res.status(400).json({ message: 'Product name is required.' })
    }
    if (!mappedCategory) {
      return res.status(400).json({ message: 'Invalid product category.' })
    }
    if (!description) {
      return res.status(400).json({ message: 'Product description is required.' })
    }
    if (!Number.isInteger(gsm) || gsm <= 0) {
      return res.status(400).json({ message: 'GSM must be a positive whole number.' })
    }
    if (!Number.isInteger(moq) || moq <= 0) {
      return res.status(400).json({ message: 'MOQ must be a positive whole number.' })
    }
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ message: 'Price must be greater than 0.' })
    }

    const createdProduct = await prisma.product.create({
      data: {
        productName,
        description,
        price,
        imageUrl,
        category: mappedCategory,
        fabric,
        gsm,
        moq,
        sizes,
        isActive,
      },
    })

    return res.status(201).json({
      success: true,
      message: 'Product added successfully',
      data: createdProduct,
    })
  } catch (err) {
    console.error('Error creating product:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

router.patch('/update/:id', async (req, res) => {
  try {
    const user = await requireCompanyUser(req, res)
    if (!user) return

    const { id } = req.params
    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({ message: 'Product not found.' })
    }

    const input = req.body?.product || req.body?.newProduct || req.body || {}
    const updateData = {}

    if (input.productName !== undefined || input.name !== undefined) {
      const productName = String(input.productName ?? input.name).trim()
      if (!productName) {
        return res.status(400).json({ message: 'Product name cannot be empty.' })
      }
      updateData.productName = productName
    }

    if (input.category !== undefined) {
      const mappedCategory = CATEGORY_TO_ENUM[String(input.category || '').trim()]
      if (!mappedCategory) {
        return res.status(400).json({ message: 'Invalid product category.' })
      }
      updateData.category = mappedCategory
    }

    if (input.description !== undefined) {
      const description = String(input.description || '').trim()
      if (!description) {
        return res.status(400).json({ message: 'Product description cannot be empty.' })
      }
      updateData.description = description
    }

    if (input.fabric !== undefined) {
      updateData.fabric = String(input.fabric || '100% Cotton').trim()
    }

    if (input.gsm !== undefined) {
      const gsm = Number(input.gsm)
      if (!Number.isInteger(gsm) || gsm <= 0) {
        return res.status(400).json({ message: 'GSM must be a positive whole number.' })
      }
      updateData.gsm = gsm
    }

    if (input.moq !== undefined) {
      const moq = Number(input.moq)
      if (!Number.isInteger(moq) || moq <= 0) {
        return res.status(400).json({ message: 'MOQ must be a positive whole number.' })
      }
      updateData.moq = moq
    }

    if (input.price !== undefined) {
      const price = Number(input.price)
      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({ message: 'Price must be greater than 0.' })
      }
      updateData.price = price
    }

    if (Array.isArray(input.sizes) && input.sizes.length > 0) {
      updateData.sizes = input.sizes.map((s) => String(s).trim()).filter(Boolean)
    }

    if (input.isActive !== undefined) {
      updateData.isActive = Boolean(input.isActive)
    }

    if (input.imageUrl !== undefined) {
      const rawImageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : ''
      updateData.imageUrl =
        rawImageUrl && !rawImageUrl.startsWith('blob:') ? rawImageUrl : null
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
    })

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    })
  } catch (err) {
    console.error('Error updating product:', err)
    return res.status(500).json({ message: 'Server error' })
  }
})

export default router
