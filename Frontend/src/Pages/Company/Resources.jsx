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

const CATEGORY_FILTERS = ['All Resources', 'Raw Material', 'Machine', 'Workforce']
const FORM_CATEGORIES = ['Raw Material', 'Machine', 'Workforce']

const INITIAL_RESOURCES = [
  {
    id: 'res-cotton-yarn',
    name: 'Cotton Yarn',
    category: 'Raw Material',
    unit: 'kg',
    currentStock: 2500,
    reservedStock: 0,
    minimumStock: 500,
    dailyCapacity: 0,
    isActive: true,
    artworkType: 'cotton-yarn',
    imageUrl: null,
  },
  {
    id: 'res-polyester-thread',
    name: 'Polyester Thread',
    category: 'Raw Material',
    unit: 'kg',
    currentStock: 3200,
    reservedStock: 0,
    minimumStock: 600,
    dailyCapacity: 0,
    isActive: true,
    artworkType: 'polyester-thread',
    imageUrl: null,
  },
  {
    id: 'res-knitting-machine',
    name: 'Knitting Machine',
    category: 'Machine',
    unit: 'units',
    currentStock: 120,
    reservedStock: 0,
    minimumStock: 150,
    dailyCapacity: 120,
    isActive: true,
    artworkType: 'knitting-machine',
    imageUrl: null,
  },
  {
    id: 'res-fabric',
    name: 'Fabric',
    category: 'Raw Material',
    unit: 'm',
    currentStock: 5000,
    reservedStock: 0,
    minimumStock: 1000,
    dailyCapacity: 0,
    isActive: true,
    artworkType: 'fabric',
    imageUrl: null,
  },
  {
    id: 'res-dye',
    name: 'Dye',
    category: 'Raw Material',
    unit: 'kg',
    currentStock: 1200,
    reservedStock: 0,
    minimumStock: 300,
    dailyCapacity: 0,
    isActive: true,
    artworkType: 'dye',
    imageUrl: null,
  },
  {
    id: 'res-skilled-operator',
    name: 'Skilled Operator',
    category: 'Workforce',
    unit: '/ day',
    currentStock: 8,
    reservedStock: 0,
    minimumStock: 4,
    dailyCapacity: 8,
    isActive: true,
    artworkType: 'skilled-operator',
    imageUrl: null,
  },
]

function inferArtworkType(category, name = '') {
  const lower = `${category} ${name}`.toLowerCase()
  if (lower.includes('cotton')) return 'cotton-yarn'
  if (lower.includes('polyester') || lower.includes('thread')) return 'polyester-thread'
  if (lower.includes('machine') || category === 'Machine') return 'knitting-machine'
  if (lower.includes('fabric')) return 'fabric'
  if (lower.includes('dye') || lower.includes('color')) return 'dye'
  if (lower.includes('operator') || category === 'Workforce') return 'skilled-operator'
  return 'fabric'
}

function formatStockValue(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0.000'
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      )
    case 'resources':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 12v9M12 12l8-4.5M12 12 4 7.5"
            stroke={active ? '#232327' : stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
        <linearGradient id="coResFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coResFabricFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coResFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coResFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coResFabricFold)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coResFabricFade)" />
    </svg>
  )
}

function ResourceArtwork({ type, imageUrl, name }) {
  if (imageUrl) {
    return <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
  }

  switch (type) {
    case 'cotton-yarn':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resCottonBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#2C2E35" />
              <stop offset="100%" stopColor="#17181C" />
            </radialGradient>
            <radialGradient id="cottonFluff" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#FAFAFA" />
              <stop offset="70%" stopColor="#D4D4D8" />
              <stop offset="100%" stopColor="#A1A1AA" />
            </radialGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resCottonBg)" />
          {/* Stem & calyxes */}
          <path d="M120 140 L120 55 M120 96 L84 72 M120 88 L158 68" stroke="#574B3E" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 86 L95 72 L86 92 Z" fill="#463C31" />
          <path d="M166 82 L145 68 L154 88 Z" fill="#463C31" />
          {/* Cotton bolls */}
          <g fill="url(#cottonFluff)">
            <circle cx="80" cy="60" r="14" />
            <circle cx="94" cy="56" r="12" />
            <circle cx="86" cy="70" r="12" />
            <circle cx="118" cy="40" r="16" />
            <circle cx="134" cy="46" r="14" />
            <circle cx="106" cy="50" r="13" />
            <circle cx="158" cy="58" r="14" />
            <circle cx="144" cy="66" r="12" />
            <circle cx="116" cy="86" r="15" />
            <circle cx="131" cy="92" r="12" />
          </g>
        </svg>
      )

    case 'polyester-thread':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resPolyBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#2A2B31" />
              <stop offset="100%" stopColor="#16171A" />
            </radialGradient>
            <linearGradient id="spoolWhite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B4B5BC" />
              <stop offset="35%" stopColor="#F4F4F5" />
              <stop offset="70%" stopColor="#E4E4E7" />
              <stop offset="100%" stopColor="#8E9098" />
            </linearGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resPolyBg)" />
          <ellipse cx="120" cy="134" rx="44" ry="8" fill="rgba(0,0,0,0.45)" />
          {/* Cone base & core */}
          <path d="M84 128 L92 34 L148 34 L156 128 Q120 138 84 128 Z" fill="url(#spoolWhite)" />
          <ellipse cx="120" cy="34" rx="28" ry="6.5" fill="#E4E4E7" />
          <ellipse cx="120" cy="30" rx="14" ry="4" fill="#B89B74" />
          <ellipse cx="120" cy="30" rx="8" ry="2.2" fill="#26221D" />
          {/* Thread lines */}
          {[46, 58, 70, 82, 94, 106, 118].map((y) => (
            <path
              key={y}
              d={`M90 ${y} Q120 ${y + 4} 150 ${y}`}
              fill="none"
              stroke="rgba(0,0,0,0.08)"
              strokeWidth="0.9"
            />
          ))}
        </svg>
      )

    case 'knitting-machine':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resMachBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#26282F" />
              <stop offset="100%" stopColor="#141519" />
            </radialGradient>
            <linearGradient id="machMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9CA3AF" />
              <stop offset="100%" stopColor="#52525B" />
            </linearGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resMachBg)" />
          {/* Stand & legs */}
          <rect x="46" y="42" width="148" height="62" rx="4" fill="#3F424A" stroke="rgba(255,255,255,0.1)" />
          <rect x="52" y="104" width="16" height="32" rx="2" fill="#52525B" />
          <rect x="172" y="104" width="16" height="32" rx="2" fill="#52525B" />
          {/* Needle bed & carriage */}
          <rect x="42" y="34" width="156" height="18" rx="3" fill="url(#machMetal)" />
          <rect x="92" y="24" width="56" height="28" rx="3" fill="#71717A" stroke="#D4D4D8" strokeOpacity="0.3" />
          {/* Yarn rack */}
          <path d="M74 34 L74 16 M166 34 L166 16 M64 16 L176 16" stroke="#A1A1AA" strokeWidth="2" />
          <rect x="86" y="18" width="10" height="14" rx="1" fill="#E4E4E7" />
          <rect x="144" y="18" width="10" height="14" rx="1" fill="#E4E4E7" />
          {/* Fabric output */}
          <rect x="74" y="70" width="92" height="50" rx="2" fill="#64748B" fillOpacity="0.45" />
          {/* Control panel */}
          <rect x="176" y="58" width="14" height="24" rx="2" fill="#18181B" stroke="#71717A" />
          <circle cx="183" cy="66" r="2" fill="#34D399" />
          <circle cx="183" cy="74" r="2" fill="#F87171" />
        </svg>
      )

    case 'fabric':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resFabBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#2A2B31" />
              <stop offset="100%" stopColor="#16171B" />
            </radialGradient>
            <linearGradient id="boltGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D4D4D8" />
              <stop offset="55%" stopColor="#9CA3AF" />
              <stop offset="100%" stopColor="#6B7280" />
            </linearGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resFabBg)" />
          {/* Folded fabric rolls */}
          <path d="M36 96 L154 52 L202 74 L84 126 Z" fill="#52525B" />
          <path d="M44 76 L158 36 L198 56 L84 100 Z" fill="#71717A" />
          <path d="M56 56 L160 22 L194 40 L90 78 Z" fill="url(#boltGrad)" />
          <path d="M56 56 Q48 66 56 76 L90 92 Q84 82 90 78 Z" fill="#9CA3AF" />
        </svg>
      )

    case 'dye':
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resDyeBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#2B2C32" />
              <stop offset="100%" stopColor="#16171B" />
            </radialGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resDyeBg)" />
          {/* Back spools */}
          <rect x="66" y="34" width="34" height="58" rx="6" fill="#C29D70" />
          <rect x="104" y="28" width="34" height="62" rx="6" fill="#D4C7B4" />
          <rect x="142" y="36" width="34" height="56" rx="6" fill="#947B63" />
          {/* Front vivid spools */}
          <rect x="44" y="56" width="44" height="72" rx="8" fill="#BE185D" />
          <ellipse cx="66" cy="56" rx="16" ry="4" fill="#D6B88D" />
          <rect x="96" y="64" width="46" height="72" rx="8" fill="#A3B822" />
          <ellipse cx="119" cy="64" rx="16" ry="4" fill="#D6B88D" />
          <rect x="150" y="58" width="44" height="72" rx="8" fill="#0284C7" />
          <ellipse cx="172" cy="58" rx="16" ry="4" fill="#D6B88D" />
        </svg>
      )

    case 'skilled-operator':
    default:
      return (
        <svg viewBox="0 0 240 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="resWorkBg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#2A2B31" />
              <stop offset="100%" stopColor="#15161A" />
            </radialGradient>
          </defs>
          <rect width="240" height="150" fill="url(#resWorkBg)" />
          {/* Table */}
          <rect x="34" y="114" width="172" height="24" rx="2" fill="#3F3F46" />
          {/* Sewing machine */}
          <rect x="44" y="102" width="66" height="12" rx="2" fill="#E4E4E7" />
          <path d="M54 102 L54 64 L96 64 L96 84 L82 84 L82 76 L68 76 L68 102 Z" fill="#D4D4D8" />
          {/* Operator */}
          <circle cx="152" cy="48" r="14" fill="#C68B67" />
          <path d="M138 44 Q152 28 166 44 Q162 34 152 34 Q142 34 138 44 Z" fill="#18181B" />
          <path d="M126 114 L132 72 Q152 64 174 72 L180 114 Z" fill="#1D4ED8" />
          <path d="M134 78 L104 98 L110 105 L140 88 Z" fill="#1E40AF" />
        </svg>
      )
  }
}

const EMPTY_FORM = {
  resourceName: '',
  category: '',
  unit: '',
  currentStock: '',
  reservedStock: '',
  minimumStock: '',
  dailyCapacity: '',
  isActive: true,
  imageFile: null,
  imagePreviewUrl: '',
}

const CompanyResources = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [resources, setResources] = useState(INITIAL_RESOURCES)
  const [activeCategory, setActiveCategory] = useState('All Resources')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingResourceId, setEditingResourceId] = useState(null)
  const [selectedResource, setSelectedResource] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const searchInputRef = useRef(null)
  const fileInputRef = useRef(null)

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

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return resources.filter((item) => {
      const catMatch =
        activeCategory === 'All Resources' || item.category === activeCategory
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q)
      return catMatch && queryMatch
    })
  }, [resources, activeCategory, searchQuery])

  const handleFileSelect = (file) => {
    if (!file) return
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setFormError('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Resource image must be 5MB or smaller.')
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

  const handleOpenCreateForm = () => {
    setFormState(EMPTY_FORM)
    setFormError('')
    setEditingResourceId(null)
    setShowForm(true)
  }

  const handleStartEditResource = (resource) => {
    setFormState({
      resourceName: resource.name || '',
      category: resource.category || '',
      unit: resource.unit || '',
      currentStock: resource.currentStock != null ? String(resource.currentStock) : '',
      reservedStock: resource.reservedStock != null ? String(resource.reservedStock) : '',
      minimumStock: resource.minimumStock != null ? String(resource.minimumStock) : '',
      dailyCapacity: resource.dailyCapacity != null ? String(resource.dailyCapacity) : '',
      isActive: Boolean(resource.isActive),
      imageFile: null,
      imagePreviewUrl: resource.imageUrl || '',
    })
    setFormError('')
    setSelectedResource(null)
    setEditingResourceId(resource.id)
    setShowForm(true)
  }

  const handleResetAndCloseForm = () => {
    setFormState(EMPTY_FORM)
    setFormError('')
    setEditingResourceId(null)
    setShowForm(false)
  }

  const handleSubmitResource = (e) => {
    e.preventDefault()
    setFormError('')

    const name = formState.resourceName.trim()
    const category = formState.category
    const unit = formState.unit.trim()

    if (!name) {
      setFormError('Resource Name is required.')
      return
    }
    if (!category) {
      setFormError('Please select a resource category.')
      return
    }
    if (!unit) {
      setFormError('Unit is required.')
      return
    }

    const currentStock = Number(formState.currentStock) || 0
    const reservedStock = Number(formState.reservedStock) || 0
    const minimumStock = Number(formState.minimumStock) || 0
    const dailyCapacity = Number(formState.dailyCapacity) || 0

    if (editingResourceId) {
      setResources((prev) =>
        prev.map((r) =>
          r.id === editingResourceId
            ? {
                ...r,
                name,
                category,
                unit,
                currentStock,
                reservedStock,
                minimumStock,
                dailyCapacity,
                isActive: formState.isActive,
                artworkType: inferArtworkType(category, name),
                imageUrl: formState.imagePreviewUrl || null,
              }
            : r
        )
      )
      setFormState(EMPTY_FORM)
      setEditingResourceId(null)
      setShowForm(false)
      setToastMsg(`"${name}" updated (frontend preview).`)
      return
    }

    const newResource = {
      id: `res-${Date.now()}`,
      name,
      category,
      unit,
      currentStock,
      reservedStock,
      minimumStock,
      dailyCapacity,
      isActive: formState.isActive,
      artworkType: inferArtworkType(category, name),
      imageUrl: formState.imagePreviewUrl || null,
    }

    setResources((prev) => [newResource, ...prev])
    setFormState(EMPTY_FORM)
    setShowForm(false)
    setActiveCategory('All Resources')
    setToastMsg(`"${name}" added to resources (frontend preview).`)
  }

  const handleToggleResourceStatus = (id) => {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    )
    setSelectedResource((prev) =>
      prev && prev.id === id ? { ...prev, isActive: !prev.isActive } : prev
    )
    setToastMsg('Resource status updated (frontend preview).')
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
        className={`fixed inset-y-0 left-0 z-40 w-[232px] bg-[#111113] border-r border-white/[0.07] flex flex-col justify-between px-3.5 py-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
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
                  const active = item.path ? location.pathname === item.path : false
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
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
                        active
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
                placeholder="Search resources..."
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
                  {resources
                    .filter((r) => r.currentStock - r.reservedStock < r.minimumStock)
                    .map((r) => (
                      <div key={r.id} className="p-2 rounded-lg bg-rose-500/10 text-rose-300">
                        Low stock alert: {r.name} ({formatStockValue(r.currentStock - r.reservedStock)} {r.unit})
                      </div>
                    ))}
                  {resources.every((r) => r.currentStock - r.reservedStock >= r.minimumStock) && (
                    <div className="p-2 rounded-lg bg-white/[0.03]">
                      All resources are above minimum stock levels.
                    </div>
                  )}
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
          {showForm ? (
            /* Add / Edit Resource Form View */
            <div className="max-w-[920px] mx-auto space-y-5">
              <button
                type="button"
                onClick={handleResetAndCloseForm}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181B] hover:bg-[#222227] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span>←</span>
                <span>Back to Resources</span>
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
                    {editingResourceId ? 'Edit Resource' : 'Add New Resource'}
                  </h1>
                  <p className="text-[13px] text-zinc-400 mt-0.5">
                    {editingResourceId
                      ? 'Update resource stock levels, capacity, and details'
                      : 'Register a new raw material, machine or workforce'}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmitResource}
                className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 sm:p-6 space-y-5"
              >
                {formError && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-300">
                    {formError}
                  </div>
                )}

                {/* Upload Image Dropzone */}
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
                  className={`rounded-xl border border-dashed transition-colors px-6 py-7 flex flex-col items-center justify-center text-center cursor-pointer ${
                    isDragging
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
                          {formState.imageFile?.name || 'Uploaded image'}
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
                      <div className="text-[14px] font-medium text-white">Upload Image</div>
                      <div className="text-[12px] text-zinc-400 mt-1">
                        Drag and drop or click to browse
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        Supports: JPG, PNG (Max 5MB)
                      </div>
                    </>
                  )}
                </div>

                {/* Resource Name + Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Resource Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.resourceName}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, resourceName: e.target.value }))
                      }
                      placeholder="Enter resource name"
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

                {/* Unit */}
                <div>
                  <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                    Unit <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.unit}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, unit: e.target.value }))
                    }
                    placeholder="e.g, kg, meter, unit, person"
                    className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                  />
                </div>

                {/* Current Stock + Reserved Stock */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Current Stock
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={formState.currentStock}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, currentStock: e.target.value }))
                      }
                      placeholder="e.g. 2500.000"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Reserved Stock
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={formState.reservedStock}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, reservedStock: e.target.value }))
                      }
                      placeholder="e.g. 0.000"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Minimum Stock + Daily Capacity */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Minimum Stock
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={formState.minimumStock}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, minimumStock: e.target.value }))
                      }
                      placeholder="e.g. 500.000"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Daily Capacity
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={formState.dailyCapacity}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, dailyCapacity: e.target.value }))
                      }
                      placeholder="e.g. 120.000"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Is Active Toggle */}
                <div>
                  <label className="block text-[12.5px] font-medium text-zinc-200 mb-2">
                    Is Active
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, isActive: !prev.isActive }))
                    }
                    className="inline-flex items-center gap-3 cursor-pointer"
                  >
                    <span
                      className={`relative w-10 h-5 rounded-full transition-colors ${
                        formState.isActive ? 'bg-emerald-500' : 'bg-zinc-600'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                          formState.isActive ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                    <span className="text-[13px] font-medium text-zinc-200">
                      {formState.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </button>
                </div>

                {/* Cancel & Add / Save Resource Actions */}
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
                    {editingResourceId ? 'Save Changes' : 'Add Resource'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Resources List View */
            <div className="space-y-5">
              {/* Page Header + Add Resource Button */}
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
                      Our Resources
                    </h1>
                    <p className="text-[13px] text-zinc-400 mt-0.5">
                      Manage your resources efficiently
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
                  <span>Add Resource</span>
                </button>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORY_FILTERS.map((category) => {
                  const active = activeCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F4F4F5] text-[#111113] border-[#F4F4F5]'
                          : 'bg-[#17171A] text-zinc-300 border-white/[0.08] hover:border-white/[0.16] hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>

              {/* 3-Column Resource Cards Grid */}
              {filteredResources.length === 0 ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center">
                  <p className="text-sm text-zinc-300 font-medium">No matching resources found</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('All Resources')
                      setSearchQuery('')
                    }}
                    className="mt-3 px-4 py-1.5 rounded-lg bg-[#222227] text-xs text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredResources.map((resource) => {
                    const availableStock = Math.max(
                      0,
                      Number(resource.currentStock || 0) - Number(resource.reservedStock || 0)
                    )
                    const isLowStock = availableStock < Number(resource.minimumStock || 0)

                    return (
                      <article
                        key={resource.id}
                        className="rounded-2xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.14] p-3.5 flex flex-col justify-between transition-colors"
                      >
                        <div>
                          {/* Resource Artwork + Active Badge */}
                          <div className="relative h-[170px] rounded-xl overflow-hidden bg-[#1B1B1E] border border-white/[0.06]">
                            <ResourceArtwork
                              type={resource.artworkType}
                              imageUrl={resource.imageUrl}
                              name={resource.name}
                            />
                            <span
                              className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-sm ${
                                resource.isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                                  : 'bg-zinc-700/60 text-zinc-300 border-zinc-500/40'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  resource.isActive ? 'bg-emerald-400' : 'bg-zinc-400'
                                }`}
                              />
                              <span>{resource.isActive ? 'Active' : 'Inactive'}</span>
                            </span>
                          </div>

                          {/* Title & Category */}
                          <div className="mt-3.5 px-0.5">
                            <h2 className="text-[16px] font-semibold text-white leading-snug">
                              {resource.name}
                            </h2>
                            <div className="flex items-center gap-1.5 text-[12px] text-zinc-400 mt-1">
                              <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                                <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                              </svg>
                              <span>{resource.category}</span>
                            </div>
                          </div>

                          {/* Available Stock */}
                          <div className="mt-3.5 px-0.5">
                            <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-400">
                              <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                                <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                              </svg>
                              <span>Available Stock</span>
                            </div>
                            <div
                              className={`text-[15px] font-semibold mt-1 tabular-nums ${
                                isLowStock ? 'text-rose-400' : 'text-emerald-400'
                              }`}
                            >
                              {formatStockValue(availableStock)}{' '}
                              {resource.unit}
                            </div>
                          </div>
                        </div>

                        {/* View Details & Edit Actions */}
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedResource(resource)}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-[12px] font-medium text-zinc-100 transition-colors cursor-pointer"
                          >
                            <span>View Details →</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartEditResource(resource)}
                            aria-label={`Edit ${resource.name}`}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1A1A1E] hover:bg-[#24242A] border border-white/[0.1] text-[12px] font-medium text-zinc-200 transition-colors cursor-pointer"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                            <span>Edit</span>
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Resource Details Modal */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedResource(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#161619] border border-white/[0.1] p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-400">{selectedResource.category}</div>
                <h3 className="text-lg font-semibold text-white">{selectedResource.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="h-44 rounded-xl overflow-hidden border border-white/[0.08] bg-[#1B1B1E]">
              <ResourceArtwork
                type={selectedResource.artworkType}
                imageUrl={selectedResource.imageUrl}
                name={selectedResource.name}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-[#121215] border border-white/[0.06] p-3.5 text-xs">
              <div>
                <div className="text-zinc-500">Current Stock</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {formatStockValue(selectedResource.currentStock)} {selectedResource.unit}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Reserved Stock</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {formatStockValue(selectedResource.reservedStock)} {selectedResource.unit}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Available Stock</div>
                <div className="font-medium text-emerald-400 mt-0.5">
                  {formatStockValue(
                    Math.max(0, selectedResource.currentStock - selectedResource.reservedStock)
                  )}{' '}
                  {selectedResource.unit}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Minimum Stock</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {formatStockValue(selectedResource.minimumStock)} {selectedResource.unit}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Daily Capacity</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {formatStockValue(selectedResource.dailyCapacity)} {selectedResource.unit}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Status</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {selectedResource.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleResourceStatus(selectedResource.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  Mark as {selectedResource.isActive ? 'Inactive' : 'Active'}
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEditResource(selectedResource)}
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
                onClick={() => setSelectedResource(null)}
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

export default CompanyResources
