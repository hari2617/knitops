import axios from 'axios'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const NAV_GROUPS = [
  [
    { id: 'dashboard', label: 'Dashboard', path: '/company/dashboard' },
    { id: 'products', label: 'Products', path: '/company/products' },
    { id: 'resources', label: 'Resources', path: '/company/resources' },
    { id: 'contracts', label: 'Contracts', path: '/company/contracts' },
  ],
  [
    { id: 'customer-queries', label: 'Customer Queries', path: '/company/customer-queries' },
    { id: 'orders', label: 'Orders', path: '/company/orders' },
  ],
  [
    { id: 'settings', label: 'Settings', path: null },
  ],
]

const CATEGORIES = [
  'All Products',
  'T-Shirts',
  'Polo Shirts',
  'Sweatshirts',
  'Hoodies',
  'Others',
]

const FORM_CATEGORIES = ['T-Shirts', 'Polo Shirts', 'Sweatshirts', 'Hoodies', 'Others']

const FABRIC_OPTIONS = [
  '100% Cotton',
  'Cotton Blend',
  'Combed Cotton',
  'Organic Cotton',
  'Cotton Piqué',
  'French Terry',
  'Fleece',
  'Polyester Blend',
]

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL']

function mapCategoryFromDb(category) {
  switch (category) {
    case 'T_SHIRT':
      return 'T-Shirts'
    case 'POLO':
      return 'Polo Shirts'
    case 'SWEATSHIRT':
      return 'Sweatshirts'
    case 'HOODIE':
      return 'Hoodies'
    case 'OTHER':
      return 'Others'
    default:
      return category || 'Others'
  }
}

function normalizeProduct(row) {
  const name = row.name || row.productName || 'Untitled Product'
  const category = mapCategoryFromDb(row.category)
  return {
    ...row,
    name,
    category,
    rawCategory: row.category,
    description: row.description || '',
    fabric: row.fabric || '100% Cotton',
    gsm: Number(row.gsm) || 180,
    moq: Number(row.moq) || 100,
    price: Number(row.price) || 0,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    isActive: Boolean(row.isActive),
    imageUrl: row.imageUrl || null,
    garmentType: row.garmentType || inferGarmentType(category, name),
  }
}

function inferGarmentType(category, name = '') {
  const lower = `${category} ${name}`.toLowerCase()
  if (lower.includes('polo')) return 'polo-navy'
  if (lower.includes('sweatshirt')) return 'sweatshirt-grey'
  if (lower.includes('hoodie')) return 'hoodie-navy'
  if (lower.includes('long')) return 'longsleeve-white'
  if (lower.includes('t-shirt') || lower.includes('tee')) return 'tee-black'
  return 'custom-knitwear'
}

function formatSizesRange(sizes) {
  if (!Array.isArray(sizes) || sizes.length === 0) return 'S - XXL'
  if (sizes.length === 1) return sizes[0]
  const ordered = SIZE_OPTIONS.filter((s) => sizes.includes(s))
  if (ordered.length >= 2 && ordered.length === sizes.length) {
    const firstIdx = SIZE_OPTIONS.indexOf(ordered[0])
    const lastIdx = SIZE_OPTIONS.indexOf(ordered[ordered.length - 1])
    if (lastIdx - firstIdx + 1 === ordered.length) {
      return `${ordered[0]} - ${ordered[ordered.length - 1]}`
    }
  }
  return sizes.join(', ')
}

function NavIcon({ id, active }) {
  const stroke = active ? '#FFFFFF' : '#8E8E95'
  switch (id) {
    case 'dashboard':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" fill={active ? '#FFFFFF' : 'none'} stroke={stroke} strokeWidth="1.7" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" fill={active ? '#FFFFFF' : 'none'} stroke={stroke} strokeWidth="1.7" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" fill={active ? '#FFFFFF' : 'none'} stroke={stroke} strokeWidth="1.7" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" fill={active ? '#FFFFFF' : 'none'} stroke={stroke} strokeWidth="1.7" />
        </svg>
      )
    case 'products':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 8h12l1 12H5L6 8Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'resources':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      )
    case 'contracts':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 12h6M9 16h3" />
        </svg>
      )
    case 'customer-queries':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 12h6M9 16h5" />
        </svg>
      )
    case 'orders':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
          <path d="m9.5 15 1.8 1.8 3.4-3.6" />
        </svg>
      )
    case 'settings':
    default:
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51.31.13.65.19 1 .19H21a2 2 0 1 1 0 4h-.09c-.35 0-.69.06-1 .19-.61.25-1 .85-1 1.51Z" />
        </svg>
      )
  }
}

function FabricWaveBanner() {
  return (
    <svg
      viewBox="0 0 220 88"
      className="w-full h-[84px] object-cover block select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="coProdFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coProdFabricFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coProdFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coProdFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coProdFabricFold)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coProdFabricFade)" />
    </svg>
  )
}

function GarmentArtwork({ type, imageUrl, name }) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="w-full h-full object-cover"
      />
    )
  }

  switch (type) {
    case 'tee-black':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpTeeBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2A2F" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="cpTeeBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1C1C20" />
              <stop offset="50%" stopColor="#111114" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpTeeBackdrop)" />
          <ellipse cx="110" cy="144" rx="52" ry="6" fill="rgba(0,0,0,0.55)" />
          <path
            d="M84 14 Q110 25 136 14 L154 21 L180 54 L159 68 L148 48 L148 142 L72 142 L72 48 L61 68 L40 54 L66 21 Z"
            fill="url(#cpTeeBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M84 14 Q110 29 136 14" fill="none" stroke="#27272B" strokeWidth="3.5" />
          <path d="M88 18 Q110 27 132 18" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
          <rect x="104" y="21" width="12" height="5" rx="1" fill="#232327" />
        </svg>
      )

    case 'polo-navy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpPoloBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#26272D" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="cpPoloBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#222E4D" />
              <stop offset="55%" stopColor="#18223C" />
              <stop offset="100%" stopColor="#10172B" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpPoloBackdrop)" />
          <ellipse cx="110" cy="144" rx="50" ry="6" fill="rgba(0,0,0,0.55)" />
          <path
            d="M86 16 L134 16 L152 22 L175 56 L154 68 L145 50 L145 142 L75 142 L75 50 L66 68 L45 56 L68 22 Z"
            fill="url(#cpPoloBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M46 57 L65 68" stroke="#CBD5E1" strokeWidth="1.6" strokeOpacity="0.65" />
          <path d="M174 57 L155 68" stroke="#CBD5E1" strokeWidth="1.6" strokeOpacity="0.65" />
          <rect x="106" y="26" width="8" height="27" rx="1.5" fill="#141C33" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
          <circle cx="110" cy="34" r="1.4" fill="#94A3B8" />
          <circle cx="110" cy="44" r="1.4" fill="#94A3B8" />
          <path d="M86 15 L108 29 L96 34 L82 22 Z" fill="#1C2744" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.8" />
          <path d="M134 15 L112 29 L124 34 L138 22 Z" fill="#1C2744" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.8" />
          <rect x="104" y="18" width="12" height="7" rx="1" fill="#E2E8F0" fillOpacity="0.9" />
        </svg>
      )

    case 'sweatshirt-grey':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpSweatBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#28282D" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="cpSweatBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B4B6BC" />
              <stop offset="55%" stopColor="#94969D" />
              <stop offset="100%" stopColor="#76787F" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpSweatBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.5)" />
          <path
            d="M86 14 Q110 24 134 14 L156 22 L176 122 L159 124 L147 54 L147 139 L73 139 L73 54 L61 124 L44 122 L64 22 Z"
            fill="url(#cpSweatBody)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M85 15 Q110 28 135 15" fill="none" stroke="#808289" strokeWidth="5" strokeLinecap="round" />
          <rect x="73" y="131" width="74" height="8" rx="1" fill="#7D7F86" />
        </svg>
      )

    case 'hoodie-navy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpHoodieBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#25272E" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="cpHoodieBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#212D4E" />
              <stop offset="55%" stopColor="#161F38" />
              <stop offset="100%" stopColor="#0E1426" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpHoodieBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.55)" />
          <path
            d="M84 22 L136 22 L156 29 L174 123 L157 125 L146 58 L146 140 L74 140 L74 58 L63 125 L46 123 L64 29 Z"
            fill="url(#cpHoodieBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M82 26 Q83 6 110 6 Q137 6 138 26 Q122 35 110 35 Q98 35 82 26 Z"
            fill="#1B2644"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
          <path d="M92 22 Q110 13 128 22 Q118 32 110 32 Q102 32 92 22 Z" fill="#0E1425" />
          <path d="M104 33 L103 58" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M116 33 L117 58" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M89 96 L131 96 L136 126 L84 126 Z" fill="#131C34" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          <rect x="74" y="132" width="72" height="8" rx="1" fill="#10182C" />
        </svg>
      )

    case 'longsleeve-white':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpLsBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2A2E" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="cpLsBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="55%" stopColor="#CECED3" />
              <stop offset="100%" stopColor="#B4B4BA" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpLsBackdrop)" />
          <ellipse cx="110" cy="144" rx="52" ry="6" fill="rgba(0,0,0,0.48)" />
          <path
            d="M86 14 Q110 24 134 14 L156 22 L176 124 L161 126 L146 54 L146 140 L74 140 L74 54 L59 126 L44 124 L64 22 Z"
            fill="url(#cpLsBody)"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M86 14 Q110 27 134 14" fill="none" stroke="#B4B4BB" strokeWidth="3" />
        </svg>
      )

    case 'custom-knitwear':
    default:
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="cpCustomBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2B30" />
              <stop offset="100%" stopColor="#1A1A1D" />
            </radialGradient>
            <linearGradient id="cpCustomBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B3D45" />
              <stop offset="55%" stopColor="#2A2B32" />
              <stop offset="100%" stopColor="#1C1D22" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#cpCustomBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.55)" />
          <path
            d="M86 15 Q110 25 134 15 L156 22 L176 122 L159 124 L147 54 L147 139 L73 139 L73 54 L61 124 L44 122 L64 22 Z"
            fill="url(#cpCustomBody)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M85 16 Q110 29 135 16" fill="none" stroke="#52535D" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="73" y="131" width="74" height="8" rx="1" fill="#23242A" />
        </svg>
      )
  }
}

const EMPTY_FORM = {
  productName: '',
  category: '',
  description: '',
  fabric: '',
  gsm: '',
  moq: '',
  price: '',
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  isActive: true,
  imageFile: null,
  imagePreviewUrl: '',
}

const CompanyProducts = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('All Products')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const searchInputRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const func = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/company/products/getall`,
          { withCredentials: true }
        )
        const rows = Array.isArray(response.data?.data) ? response.data.data : []
        setProducts(rows.map(normalizeProduct))
      } catch (err) {
        console.log(err)
        if (err.response?.status === 401) {
          navigate('/login')
        } else {
          setToastMsg(err.response?.data?.message || 'Unable to load products.')
        }
      } finally {
        setLoading(false)
      }
    }
    func()
  }, [navigate])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [toastMsg])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((item) => {
      const catMatch =
        activeCategory === 'All Products' || item.category === activeCategory
      const queryMatch =
        !q ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.fabric || '').toLowerCase().includes(q)
      return catMatch && queryMatch
    })
  }, [products, activeCategory, searchQuery])

  const handleFileSelect = (file) => {
    if (!file) return
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setFormError('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Product image must be 5MB or smaller.')
      return
    }
    setFormError('')
    const previewUrl = URL.createObjectURL(file)
    setFormState((prev) => ({
      ...prev,
      imageFile: file,
      imagePreviewUrl: previewUrl,
    }))
  }

  const handleToggleSize = (size) => {
    setFormState((prev) => {
      const exists = prev.sizes.includes(size)
      const next = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size]
      return { ...prev, sizes: next }
    })
  }

  const handleResetAndCloseForm = () => {
    setFormState(EMPTY_FORM)
    setFormError('')
    setEditingProductId(null)
    setShowAddForm(false)
  }

  const handleOpenCreateForm = () => {
    setFormState(EMPTY_FORM)
    setFormError('')
    setEditingProductId(null)
    setShowAddForm(true)
  }

  const handleStartEditProduct = (product) => {
    setFormState({
      productName: product.name || '',
      category: product.category || '',
      description: product.description || '',
      fabric: product.fabric || '',
      gsm: product.gsm != null ? String(product.gsm) : '',
      moq: product.moq != null ? String(product.moq) : '',
      price: product.price != null ? String(product.price) : '',
      sizes:
        Array.isArray(product.sizes) && product.sizes.length > 0
          ? [...product.sizes]
          : ['S', 'M', 'L', 'XL', 'XXL'],
      isActive: Boolean(product.isActive),
      imageFile: null,
      imagePreviewUrl: product.imageUrl || '',
    })
    setFormError('')
    setSelectedProduct(null)
    setEditingProductId(product.id)
    setShowAddForm(true)
  }

  const handleSubmitProduct = async (e) => {
    e.preventDefault()
    setFormError('')

    const name = formState.productName.trim()
    const category = formState.category
    const description = formState.description.trim()

    if (!name) {
      setFormError('Product Name is required.')
      return
    }
    if (!category) {
      setFormError('Please select a product category.')
      return
    }
    if (!description) {
      setFormError('Product description is required.')
      return
    }

    const gsmNum = Number(formState.gsm) || 180
    const moqNum = Number(formState.moq) || 100
    const priceNum = Number(formState.price) || 450
    const resolvedSizes =
      formState.sizes.length > 0 ? formState.sizes : ['S', 'M', 'L', 'XL', 'XXL']
    const resolvedFabric = formState.fabric || '100% Cotton'

    if (editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
              ...p,
              name,
              category,
              description,
              fabric: resolvedFabric,
              gsm: gsmNum,
              sizes: resolvedSizes,
              moq: moqNum,
              price: priceNum,
              isActive: formState.isActive,
              garmentType: inferGarmentType(category, name),
              imageUrl: formState.imagePreviewUrl || null,
            }
            : p
        )
      )

      setFormState(EMPTY_FORM)
      setEditingProductId(null)
      setShowAddForm(false)
      setToastMsg(`"${name}" updated (frontend preview).`)
      return


    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      name,
      category,
      description,
      fabric: resolvedFabric,
      gsm: gsmNum,
      sizes: resolvedSizes,
      moq: moqNum,
      price: priceNum,
      isActive: formState.isActive,
      garmentType: inferGarmentType(category, name),
      imageUrl: formState.imagePreviewUrl || null,
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/company/products/updateProduct`,
        { newProduct },
        { withCredentials: true }
      )

      const saved = response.data?.data
        ? normalizeProduct(response.data.data)
        : newProduct

      setProducts((prev) => [saved, ...prev])
      setFormState(EMPTY_FORM)
      setShowAddForm(false)
      setActiveCategory('All Products')
      setToastMsg(response.data?.message || `"${name}" added successfully!`)
    } catch (err) {
      console.log(err)
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }
      setFormError(err.response?.data?.message || 'Unable to save product.')
    }
  }

  const handleToggleProductStatus = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    )
    setSelectedProduct((prev) =>
      prev && prev.id === id ? { ...prev, isActive: !prev.isActive } : prev
    )
    setToastMsg('Product status updated (frontend preview).')
  }

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-100 flex font-sans antialiased selection:bg-zinc-700 selection:text-white">
      {/* Mobile sidebar backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Company Portal) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[232px] bg-[#111113] border-r border-white/[0.07] flex flex-col justify-between px-3.5 py-5 transition-transform duration-200 lg:static lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2 mb-7">
            <svg
              className="w-8 h-8 text-white shrink-0"
              viewBox="0 0 36 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 4.5a2 2 0 1 1 3.8.8c0 1.1-1 1.6-1.8 2.1v1.2" />
              <path d="M11 8.6 6 11.4 3.5 16l3.2 1.8 1.5-2.6V27h19.6V15.2l1.5 2.6L32.5 16 30 11.4l-5-2.8a7.4 7.4 0 0 1-14 0Z" />
            </svg>
            <div className="leading-tight">
              <div className="text-[19px] font-semibold tracking-tight text-white">KnitOps</div>
              <div className="text-[11px] text-zinc-400">Company Portal</div>
            </div>
          </div>

          {/* Grouped Navigation Menu */}
          <nav className="space-y-3">
            {NAV_GROUPS.map((group, gIdx) => (
              <div
                key={`grp-${gIdx}`}
                className={
                  gIdx > 0 ? 'pt-3 border-t border-white/[0.05] space-y-1' : 'space-y-1'
                }
              >
                {group.map((item) => {
                  const active = item.path
                    ? location.pathname === item.path
                    : false
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        if (item.path) {
                          navigate(item.path)
                        } else {
                          setToastMsg(`${item.label} page will be wired next.`)
                        }
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${active
                        ? 'bg-[#232327] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                        }`}
                    >
                      <NavIcon id={item.id} active={active} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Brand Mission Card with Logout */}
        <div className="mt-6">
          <div className="rounded-xl bg-[#161618] border border-white/[0.08] overflow-hidden">
            <FabricWaveBanner />
            <div className="px-3.5 pb-3.5 pt-1">
              <div className="text-[13px] font-semibold text-white">KnitOps</div>
              <p className="text-[11.5px] text-zinc-400 leading-snug mt-0.5">
                Manufacturing Excellence,
                <br />
                Delivered Together.
              </p>
              <button
                type="button"
                onClick={() => setToastMsg('Logout action (frontend preview).')}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-[#1F1F23] hover:bg-[#27272C] border border-white/[0.12] text-[12px] font-medium text-zinc-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5" />
                  <path d="M21 12H9" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between gap-4 bg-[#0D0D0F] relative z-20">
          <div className="flex items-center gap-3 flex-1 max-w-[390px]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#161618] border border-white/[0.08] text-zinc-300 hover:text-white"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-[#161618] border border-white/[0.08] focus:border-white/[0.2] rounded-xl pl-10 pr-14 py-2 text-[13px] text-zinc-200 placeholder:text-zinc-500 outline-none transition-colors"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-zinc-500 font-medium tracking-wide pointer-events-none">
                ⌘ K
              </span>
            </div>
          </div>

          {/* Header Right Controls */}
          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev)
                setAccountMenuOpen(false)
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
                <path d="M9.5 17a2.5 2.5 0 0 0 5 0" />
              </svg>
            </button>

            {notificationsOpen && (
              <div className="absolute right-24 top-11 z-30 w-72 rounded-xl bg-[#18181B] border border-white/[0.1] p-3 shadow-2xl">
                <div className="text-xs font-semibold text-zinc-200 mb-2">Notifications</div>
                <div className="space-y-2 text-xs text-zinc-400">
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    {products.length} products currently configured in catalog.
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setAccountMenuOpen((prev) => !prev)
                setNotificationsOpen(false)
              }}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#242428] border border-white/[0.1] flex items-center justify-center text-xs font-semibold text-zinc-200">
                R
              </span>
              <span className="text-[13px] font-medium text-zinc-200 hidden sm:inline">
                Rahul Textiles
              </span>
              <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-11 z-30 w-44 rounded-xl bg-[#18181B] border border-white/[0.1] py-1 shadow-2xl text-xs">
                <div className="px-3.5 py-2 border-b border-white/[0.07]">
                  <div className="font-medium text-white">Rahul Textiles</div>
                  <div className="text-zinc-500">Company Portal</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    navigate('/company/dashboard')
                  }}
                  className="w-full text-left px-3.5 py-2 text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    setToastMsg('Logout action (frontend preview).')
                  }}
                  className="w-full text-left px-3.5 py-2 text-zinc-400 hover:text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1440px] w-full mx-auto">
          {showAddForm ? (
            /* Add New Product Form View */
            <div className="max-w-[920px] mx-auto space-y-5">
              <button
                type="button"
                onClick={handleResetAndCloseForm}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181B] hover:bg-[#222227] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span>←</span>
                <span>Back to Products</span>
              </button>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                    <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                    {editingProductId ? 'Edit Product' : 'Add New Product'}
                  </h1>
                  <p className="text-[13px] text-zinc-400 mt-0.5">
                    {editingProductId
                      ? 'Update product details in your catalog'
                      : 'Fill in the details to add a new product to your catalog'}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmitProduct}
                className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 sm:p-6 space-y-5"
              >
                {formError && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-300">
                    {formError}
                  </div>
                )}

                {/* Upload Product Image Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setIsDragging(false)
                    const file = e.dataTransfer.files?.[0]
                    handleFileSelect(file)
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-xl border border-dashed transition-colors px-6 py-7 flex flex-col items-center justify-center text-center cursor-pointer ${isDragging
                    ? 'border-white/40 bg-white/[0.05]'
                    : 'border-white/[0.14] bg-[#121214] hover:border-white/[0.25]'
                    }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />

                  {formState.imagePreviewUrl ? (
                    <div className="flex flex-col items-center gap-3">
                      <img
                        src={formState.imagePreviewUrl}
                        alt="Preview"
                        className="w-28 h-28 rounded-xl object-cover border border-white/[0.12]"
                      />
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-zinc-300 truncate max-w-[240px]">
                          {formState.imageFile?.name}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setFormState((prev) => ({
                              ...prev,
                              imageFile: null,
                              imagePreviewUrl: '',
                            }))
                          }}
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-[#1C1C20] border border-white/[0.08] flex items-center justify-center text-zinc-300 mb-2.5">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 16V7" />
                          <path d="m8.5 10.5 3.5-3.5 3.5 3.5" />
                          <path d="M20 16.5a4.5 4.5 0 0 0-1.5-8.7 5.5 5.5 0 0 0-10.7-1.1A4 4 0 0 0 4 14.5" />
                        </svg>
                      </div>
                      <div className="text-[14px] font-medium text-white">
                        Upload Product Image
                      </div>
                      <div className="text-[12px] text-zinc-400 mt-1">
                        Drag and drop or click to browse
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        Supports: JPG, PNG (Max 5MB)
                      </div>
                    </>
                  )}
                </div>

                {/* Product Name + Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Product Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.productName}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, productName: e.target.value }))
                      }
                      placeholder="Enter product name"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Category <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={formState.category}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, category: e.target.value }))
                        }
                        className="w-full appearance-none rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 pr-9 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        <option value="" className="bg-[#18181B] text-zinc-400">
                          Select category
                        </option>
                        {FORM_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#18181B] text-zinc-100">
                            {cat}
                          </option>
                        ))}
                      </select>
                      <svg
                        className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                    Description <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Describe your product..."
                    className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors resize-none"
                  />
                </div>

                {/* Fabric + GSM */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Fabric
                    </label>
                    <div className="relative">
                      <select
                        value={formState.fabric}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, fabric: e.target.value }))
                        }
                        className="w-full appearance-none rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 pr-9 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        <option value="" className="bg-[#18181B] text-zinc-400">
                          Select fabric
                        </option>
                        {FABRIC_OPTIONS.map((fab) => (
                          <option key={fab} value={fab} className="bg-[#18181B] text-zinc-100">
                            {fab}
                          </option>
                        ))}
                      </select>
                      <svg
                        className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      GSM
                    </label>
                    <input
                      type="number"
                      min="60"
                      max="600"
                      value={formState.gsm}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, gsm: e.target.value }))
                      }
                      placeholder="e.g. 240"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* MOQ + Price */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      MOQ
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formState.moq}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, moq: e.target.value }))
                      }
                      placeholder="e.g. 100"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Price (₹ per piece)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formState.price}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, price: e.target.value }))
                      }
                      placeholder="e.g. 500"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Sizes Available + Status Toggle */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-2">
                      Sizes Available
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {SIZE_OPTIONS.map((size) => {
                        const checked = formState.sizes.includes(size)
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleToggleSize(size)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${checked
                              ? 'bg-[#25252B] border-white/[0.25] text-white'
                              : 'bg-[#1A1A1E] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                              }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${checked
                                ? 'bg-zinc-200 border-zinc-200 text-[#111113]'
                                : 'border-zinc-500'
                                }`}
                            >
                              {checked && (
                                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                              )}
                            </span>
                            <span>{size}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-2">
                      Status
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({ ...prev, isActive: !prev.isActive }))
                      }
                      className="inline-flex items-center gap-3 cursor-pointer"
                    >
                      <span
                        className={`relative w-10 h-5 rounded-full transition-colors ${formState.isActive ? 'bg-emerald-500' : 'bg-zinc-600'
                          }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${formState.isActive ? 'translate-x-5' : 'translate-x-0'
                            }`}
                        />
                      </span>
                      <span className="text-[13px] font-medium text-zinc-200">
                        {formState.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Cancel & Add Product Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResetAndCloseForm}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1E1E22] hover:bg-[#26262C] border border-white/[0.1] text-[13px] font-medium text-zinc-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-[#111113] text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    {editingProductId ? 'Save Changes' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Products List View */
            <div className="space-y-5">
              {/* Page Header + Add Product Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                      <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                      Our Products
                    </h1>
                    <p className="text-[13px] text-zinc-400 mt-0.5">
                      Explore our knitwear products and specifications
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateForm}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B1B1F] hover:bg-[#24242A] border border-white/[0.12] text-[13px] font-medium text-white transition-colors cursor-pointer"
                >
                  <span className="w-4 h-4 rounded-full border border-zinc-400 flex items-center justify-center text-[12px] leading-none">
                    +
                  </span>
                  <span>Add Product</span>
                </button>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${active
                        ? 'bg-[#F4F4F5] text-[#111113] border-[#F4F4F5]'
                        : 'bg-[#17171A] text-zinc-300 border-white/[0.08] hover:border-white/[0.16] hover:text-white'
                        }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>

              {/* 3-Column Product Cards Grid */}
              {loading ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center text-sm text-zinc-400">
                  Loading products...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center">
                  <p className="text-sm text-zinc-300 font-medium">No matching products found</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('All Products')
                      setSearchQuery('')
                    }}
                    className="mt-3 px-4 py-1.5 rounded-lg bg-[#222227] text-xs text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-2xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.14] p-3.5 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        {/* Product Artwork + Active Status Badge */}
                        <div className="relative h-[175px] rounded-xl overflow-hidden bg-[#1B1B1E] border border-white/[0.06]">
                          <GarmentArtwork
                            type={product.garmentType}
                            imageUrl={product.imageUrl}
                            name={product.name}
                          />
                          <span
                            className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-sm ${product.isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                              : 'bg-zinc-700/60 text-zinc-300 border-zinc-500/40'
                              }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${product.isActive ? 'bg-emerald-400' : 'bg-zinc-400'
                                }`}
                            />
                            <span>{product.isActive ? 'Active' : 'Inactive'}</span>
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div className="mt-3.5 px-0.5">
                          <h2 className="text-[15.5px] font-semibold text-white leading-snug">
                            {product.name}
                          </h2>
                          <p className="text-[12.5px] text-zinc-400 mt-1 line-clamp-2 min-h-[34px]">
                            {product.description}
                          </p>
                        </div>

                        {/* Specs Row */}
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-zinc-300 px-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                              <path d="M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" />
                            </svg>
                            <span>{product.fabric}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                              <path d="M6 8h12l1 12H5L6 8Z" />
                              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                            </svg>
                            <span>{product.gsm} GSM</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                              <path d="M16 3h5v5M8 21H3v-5M21 3l-7 7M3 21l7-7" />
                            </svg>
                            <span>{formatSizesRange(product.sizes)}</span>
                          </span>
                        </div>
                      </div>

                      {/* Price, Edit Icon & View Details */}
                      <div className="mt-3.5 pt-2 flex items-center justify-between gap-2 px-0.5">
                        <div className="text-[12.5px] text-zinc-400">
                          From{' '}
                          <span className="text-[14.5px] font-semibold text-white">
                            ₹{Number(product.price).toLocaleString('en-IN')}
                          </span>{' '}
                          / piece
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEditProduct(product)}
                            title={`Edit ${product.name}`}
                            aria-label={`Edit ${product.name}`}
                            className="p-1.5 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-[12px] font-medium text-zinc-100 transition-colors cursor-pointer"
                          >
                            <span>View Details →</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#161619] border border-white/[0.1] p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-400">{selectedProduct.category}</div>
                <h3 className="text-lg font-semibold text-white">{selectedProduct.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="h-44 rounded-xl overflow-hidden border border-white/[0.08] bg-[#1B1B1E]">
              <GarmentArtwork
                type={selectedProduct.garmentType}
                imageUrl={selectedProduct.imageUrl}
                name={selectedProduct.name}
              />
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              {selectedProduct.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#121215] border border-white/[0.06] p-3 text-xs">
              <div>
                <div className="text-zinc-500">Fabric</div>
                <div className="font-medium text-zinc-100 mt-0.5">{selectedProduct.fabric}</div>
              </div>
              <div>
                <div className="text-zinc-500">GSM</div>
                <div className="font-medium text-zinc-100 mt-0.5">{selectedProduct.gsm} GSM</div>
              </div>
              <div>
                <div className="text-zinc-500">MOQ</div>
                <div className="font-medium text-zinc-100 mt-0.5">{selectedProduct.moq} pcs</div>
              </div>
              <div>
                <div className="text-zinc-500">Base Price</div>
                <div className="font-medium text-white mt-0.5">
                  ₹{Number(selectedProduct.price).toLocaleString('en-IN')} / pc
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleProductStatus(selectedProduct.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  Mark as {selectedProduct.isActive ? 'Inactive' : 'Active'}
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEditProduct(selectedProduct)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  <span>Edit</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-[#111113] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Frontend Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#1E1E22] border border-white/[0.12] px-4 py-2.5 text-xs text-zinc-200 shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  )
}

export default CompanyProducts
