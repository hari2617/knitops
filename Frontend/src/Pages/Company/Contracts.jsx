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

// Matches Prisma enum ContractStatus
const CONTRACT_STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PARTIALLY_COMPLETED', label: 'Partially Completed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DELAYED', label: 'Delayed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const FILTER_TABS = [
  { value: 'ALL', label: 'All Contracts' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DRAFT', label: 'Draft / Pending' },
  { value: 'DELAYED', label: 'Delayed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

// Reference lists matching Prisma Contractor & Product models (frontend preview until backend API is wired)
const SAMPLE_CONTRACTORS = [
  {
    id: 'ctr-1',
    name: 'Ramesh Kumar',
    mobile: '+91 98765 43210',
    address: 'Tirupur Unit A, Tamil Nadu',
    dailyCapacity: 250,
  },
  {
    id: 'ctr-2',
    name: 'Suresh Textiles',
    mobile: '+91 98422 11890',
    address: 'Avinashi Road, Tirupur',
    dailyCapacity: 200,
  },
  {
    id: 'ctr-3',
    name: 'Karthik Garments',
    mobile: '+91 97890 65432',
    address: 'Palladam Industrial Estate',
    dailyCapacity: 180,
  },
]

const SAMPLE_PRODUCTS = [
  { id: 'prd-1', productName: 'Cotton T-Shirt', artworkType: 'polo-navy' },
  { id: 'prd-2', productName: 'Crew Neck Sweatshirt', artworkType: 'sweatshirt-grey' },
  { id: 'prd-3', productName: 'Hoodie', artworkType: 'hoodie-charcoal' },
  { id: 'prd-4', productName: 'Long Sleeve T-Shirt', artworkType: 'longsleeve-white' },
  { id: 'prd-5', productName: 'Polo T-Shirt', artworkType: 'polo-navy' },
]

const INITIAL_CONTRACTS = [
  {
    id: 'con-1',
    contractCode: 'CON-2026-001',
    contractName: 'Cotton T-Shirt Production',
    contractorId: 'ctr-1',
    productId: 'prd-1',
    assignedQuantity: 2000,
    completedQuantity: 800,
    dailyCapacity: 200,
    startDate: '2026-12-20',
    deliveryDate: '2026-12-30',
    status: 'IN_PROGRESS',
    remarks: 'Prioritize export-grade stitching and 180 GSM combed cotton inspection.',
  },
  {
    id: 'con-2',
    contractCode: 'CON-2026-002',
    contractName: 'Crew Neck Sweatshirt Production',
    contractorId: 'ctr-2',
    productId: 'prd-2',
    assignedQuantity: 1500,
    completedQuantity: 0,
    dailyCapacity: 150,
    startDate: '2026-12-24',
    deliveryDate: '2027-01-05',
    status: 'ASSIGNED',
    remarks: 'Ribbed cuffs and collar yarn batch #B-412 allocated.',
  },
  {
    id: 'con-3',
    contractCode: 'CON-2026-003',
    contractName: 'Hoodie Production',
    contractorId: 'ctr-3',
    productId: 'prd-3',
    assignedQuantity: 1200,
    completedQuantity: 0,
    dailyCapacity: 120,
    startDate: '2027-01-10',
    deliveryDate: '2027-01-20',
    status: 'DRAFT',
    remarks: 'Awaiting final drawstring eyelet approval.',
  },
  {
    id: 'con-4',
    contractCode: 'CON-2026-004',
    contractName: 'Long Sleeve T-Shirt Production',
    contractorId: 'ctr-1',
    productId: 'prd-4',
    assignedQuantity: 800,
    completedQuantity: 800,
    dailyCapacity: 100,
    startDate: '2026-12-01',
    deliveryDate: '2026-12-10',
    status: 'COMPLETED',
    remarks: 'Final QC passed with zero defects.',
  },
  {
    id: 'con-5',
    contractCode: 'CON-2026-005',
    contractName: 'Polo T-Shirt Production',
    contractorId: 'ctr-2',
    productId: 'prd-5',
    assignedQuantity: 1000,
    completedQuantity: 1000,
    dailyCapacity: 125,
    startDate: '2026-12-03',
    deliveryDate: '2026-12-14',
    status: 'COMPLETED',
    remarks: 'Delivered to main warehouse.',
  },
]

function formatDuration(startVal, endVal) {
  if (!startVal && !endVal) return '—'
  const parse = (v) => {
    if (!v) return null
    const d = new Date(`${v}T00:00:00`)
    return Number.isNaN(d.getTime()) ? new Date(v) : d
  }
  const s = parse(startVal)
  const e = parse(endVal)
  if (!s || Number.isNaN(s.getTime()) || !e || Number.isNaN(e.getTime())) {
    return `${startVal || '—'} – ${endVal || '—'}`
  }

  const sameYear = s.getFullYear() === e.getFullYear()
  const sLabel = s.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
  const eLabel = e.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
  return `${sLabel} – ${eLabel}`
}

function getStatusMeta(status) {
  switch (status) {
    case 'IN_PROGRESS':
      return {
        label: 'In Progress',
        pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
        dot: 'bg-emerald-400',
        bar: 'bg-indigo-400',
      }
    case 'PARTIALLY_COMPLETED':
      return {
        label: 'Partially Completed',
        pill: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
        dot: 'bg-teal-400',
        bar: 'bg-teal-400',
      }
    case 'ASSIGNED':
      return {
        label: 'Assigned',
        pill: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
        dot: 'bg-blue-400',
        bar: 'bg-blue-400',
      }
    case 'ACCEPTED':
      return {
        label: 'Accepted',
        pill: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
        dot: 'bg-sky-400',
        bar: 'bg-sky-400',
      }
    case 'COMPLETED':
      return {
        label: 'Completed',
        pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
        dot: 'bg-emerald-400',
        bar: 'bg-emerald-400',
      }
    case 'DELAYED':
      return {
        label: 'Delayed',
        pill: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
        dot: 'bg-rose-400',
        bar: 'bg-rose-400',
      }
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        pill: 'bg-zinc-600/25 text-zinc-300 border-zinc-500/35',
        dot: 'bg-zinc-400',
        bar: 'bg-zinc-500',
      }
    case 'DRAFT':
    default:
      return {
        label: 'Pending',
        pill: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
        dot: 'bg-amber-400',
        bar: 'bg-amber-400',
      }
  }
}

function inferArtworkFromProduct(productName = '') {
  const lower = productName.toLowerCase()
  if (lower.includes('sweatshirt')) return 'sweatshirt-grey'
  if (lower.includes('hoodie')) return 'hoodie-charcoal'
  if (lower.includes('long')) return 'longsleeve-white'
  return 'polo-navy'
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
        </svg>
      )
    case 'contracts':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 3v5h5" stroke={active ? '#232327' : stroke} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m9.5 14.5 1.8 1.8 3.5-3.8" stroke={active ? '#232327' : stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
        <linearGradient id="coConFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coConFabricFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coConFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coConFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coConFabricFold)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coConFabricFade)" />
    </svg>
  )
}

function ContractGarmentArtwork({ type }) {
  switch (type) {
    case 'sweatshirt-grey':
      return (
        <svg viewBox="0 0 180 160" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="conSweatBg" cx="50%" cy="45%" r="58%">
              <stop offset="0%" stopColor="#2A2B31" />
              <stop offset="100%" stopColor="#19191D" />
            </radialGradient>
            <linearGradient id="conSweatBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C4C6CC" />
              <stop offset="55%" stopColor="#9FA2AA" />
              <stop offset="100%" stopColor="#7C7E86" />
            </linearGradient>
          </defs>
          <rect width="180" height="160" fill="url(#conSweatBg)" />
          <path
            d="M68 18 Q90 27 112 18 L132 26 L150 128 L135 130 L124 60 L124 142 L56 142 L56 60 L45 130 L30 128 L48 26 Z"
            fill="url(#conSweatBody)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M68 19 Q90 31 112 19" fill="none" stroke="#858790" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="56" y="134" width="68" height="8" rx="1" fill="#82848C" />
        </svg>
      )

    case 'hoodie-charcoal':
      return (
        <svg viewBox="0 0 180 160" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="conHoodieBg" cx="50%" cy="45%" r="58%">
              <stop offset="0%" stopColor="#2A2B31" />
              <stop offset="100%" stopColor="#18181C" />
            </radialGradient>
            <linearGradient id="conHoodieBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B3D44" />
              <stop offset="55%" stopColor="#2B2C32" />
              <stop offset="100%" stopColor="#1C1D22" />
            </linearGradient>
          </defs>
          <rect width="180" height="160" fill="url(#conHoodieBg)" />
          <path
            d="M66 26 L114 26 L132 33 L148 128 L133 130 L123 64 L123 144 L57 144 L57 64 L47 130 L32 128 L48 33 Z"
            fill="url(#conHoodieBody)"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M65 30 Q66 10 90 10 Q114 10 115 30 Q100 39 90 39 Q80 39 65 30 Z" fill="#2A2B31" stroke="rgba(255,255,255,0.1)" />
          <path d="M74 26 Q90 17 106 26 Q98 35 90 35 Q82 35 74 26 Z" fill="#17181C" />
          <path d="M84 37 L83 62 M96 37 L97 62" stroke="#52525B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M70 100 L110 100 L114 128 L66 128 Z" fill="#222328" stroke="rgba(255,255,255,0.06)" />
        </svg>
      )

    case 'longsleeve-white':
      return (
        <svg viewBox="0 0 180 160" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="conLsBg" cx="50%" cy="45%" r="58%">
              <stop offset="0%" stopColor="#2A2A2E" />
              <stop offset="100%" stopColor="#19191D" />
            </radialGradient>
            <linearGradient id="conLsBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4F4F5" />
              <stop offset="55%" stopColor="#DCDCE0" />
              <stop offset="100%" stopColor="#C4C4CA" />
            </linearGradient>
          </defs>
          <rect width="180" height="160" fill="url(#conLsBg)" />
          <path
            d="M68 18 Q90 27 112 18 L132 26 L150 129 L136 131 L123 60 L123 142 L57 142 L57 60 L44 131 L30 129 L48 26 Z"
            fill="url(#conLsBody)"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M68 18 Q90 30 112 18" fill="none" stroke="#C4C4CA" strokeWidth="2.8" />
        </svg>
      )

    case 'polo-navy':
    default:
      return (
        <svg viewBox="0 0 180 160" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="conPoloBg" cx="50%" cy="45%" r="58%">
              <stop offset="0%" stopColor="#262830" />
              <stop offset="100%" stopColor="#18191E" />
            </radialGradient>
            <linearGradient id="conPoloBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#25345C" />
              <stop offset="55%" stopColor="#192544" />
              <stop offset="100%" stopColor="#101830" />
            </linearGradient>
          </defs>
          <rect width="180" height="160" fill="url(#conPoloBg)" />
          <path
            d="M68 19 L112 19 L129 25 L150 58 L131 69 L123 52 L123 142 L57 142 L57 52 L49 69 L30 58 L51 25 Z"
            fill="url(#conPoloBody)"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M31 59 L48 69 M149 59 L132 69" stroke="#CBD5E1" strokeWidth="1.5" strokeOpacity="0.65" />
          <rect x="86" y="29" width="8" height="26" rx="1.5" fill="#141C33" />
          <circle cx="90" cy="36" r="1.4" fill="#94A3B8" />
          <circle cx="90" cy="46" r="1.4" fill="#94A3B8" />
          <path d="M68 18 L88 31 L77 36 L64 24 Z" fill="#1D2A4A" stroke="#E2E8F0" strokeWidth="1" strokeOpacity="0.8" />
          <path d="M112 18 L92 31 L103 36 L116 24 Z" fill="#1D2A4A" stroke="#E2E8F0" strokeWidth="1" strokeOpacity="0.8" />
        </svg>
      )
  }
}

const EMPTY_FORM = {
  contractCode: '',
  contractName: '',
  contractorId: '',
  productId: '',
  assignedQuantity: '',
  completedQuantity: '0',
  dailyCapacity: '',
  startDate: '',
  deliveryDate: '',
  status: 'ASSIGNED',
  remarks: '',
}

const CompanyContracts = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [contracts, setContracts] = useState(INITIAL_CONTRACTS)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingContractId, setEditingContractId] = useState(null)
  const [selectedContract, setSelectedContract] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const searchInputRef = useRef(null)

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

  const contractorById = useMemo(
    () => Object.fromEntries(SAMPLE_CONTRACTORS.map((c) => [c.id, c])),
    []
  )
  const productById = useMemo(
    () => Object.fromEntries(SAMPLE_PRODUCTS.map((p) => [p.id, p])),
    []
  )

  const enrichedContracts = useMemo(
    () =>
      contracts.map((c) => {
        const contractor = contractorById[c.contractorId]
        const product = productById[c.productId]
        const assigned = Number(c.assignedQuantity) || 0
        const completed = Number(c.completedQuantity) || 0
        const progressPct =
          assigned > 0 ? Math.min(100, Math.round((completed / assigned) * 100)) : 0
        const productName = product?.productName || 'Custom Garment'

        return {
          ...c,
          contractorName: contractor?.name || 'Assigned Contractor',
          contractorMobile: contractor?.mobile || '—',
          productName,
          artworkType: product?.artworkType || inferArtworkFromProduct(productName),
          durationLabel: formatDuration(c.startDate, c.deliveryDate),
          progressPct,
        }
      }),
    [contracts, contractorById, productById]
  )

  const stats = useMemo(() => {
    const total = enrichedContracts.length
    const inProgress = enrichedContracts.filter(
      (c) =>
        c.status === 'IN_PROGRESS' ||
        c.status === 'PARTIALLY_COMPLETED' ||
        c.status === 'ACCEPTED'
    ).length
    const completed = enrichedContracts.filter((c) => c.status === 'COMPLETED').length
    const pending = enrichedContracts.filter(
      (c) => c.status === 'DRAFT' || c.status === 'ASSIGNED'
    ).length
    return { total, inProgress, completed, pending }
  }, [enrichedContracts])

  const filteredContracts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enrichedContracts.filter((item) => {
      let statusMatch = true
      if (statusFilter === 'IN_PROGRESS') {
        statusMatch =
          item.status === 'IN_PROGRESS' ||
          item.status === 'PARTIALLY_COMPLETED' ||
          item.status === 'ACCEPTED'
      } else if (statusFilter !== 'ALL') {
        statusMatch = item.status === statusFilter
      }

      const queryMatch =
        !q ||
        item.contractCode.toLowerCase().includes(q) ||
        item.contractName.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q) ||
        item.contractorName.toLowerCase().includes(q)
      return statusMatch && queryMatch
    })
  }, [enrichedContracts, statusFilter, searchQuery])

  const handleOpenCreateForm = () => {
    const nextNum = String(contracts.length + 1).padStart(3, '0')
    setFormState({
      ...EMPTY_FORM,
      contractCode: `CON-2026-${nextNum}`,
    })
    setFormError('')
    setEditingContractId(null)
    setShowForm(true)
  }

  const handleStartEditContract = (contract) => {
    setFormState({
      contractCode: contract.contractCode || '',
      contractName: contract.contractName || '',
      contractorId: contract.contractorId || '',
      productId: contract.productId || '',
      assignedQuantity:
        contract.assignedQuantity != null ? String(contract.assignedQuantity) : '',
      completedQuantity:
        contract.completedQuantity != null ? String(contract.completedQuantity) : '0',
      dailyCapacity:
        contract.dailyCapacity != null ? String(contract.dailyCapacity) : '',
      startDate: contract.startDate || '',
      deliveryDate: contract.deliveryDate || '',
      status: contract.status || 'DRAFT',
      remarks: contract.remarks || '',
    })
    setFormError('')
    setSelectedContract(null)
    setEditingContractId(contract.id)
    setShowForm(true)
  }

  const handleResetAndCloseForm = () => {
    setFormState(EMPTY_FORM)
    setFormError('')
    setEditingContractId(null)
    setShowForm(false)
  }

  const handleContractorChange = (contractorId) => {
    const contractor = contractorById[contractorId]
    setFormState((prev) => ({
      ...prev,
      contractorId,
      dailyCapacity:
        !prev.dailyCapacity && contractor?.dailyCapacity
          ? String(contractor.dailyCapacity)
          : prev.dailyCapacity,
    }))
  }

  const handleSubmitContract = (e) => {
    e.preventDefault()
    setFormError('')

    const contractCode = formState.contractCode.trim()
    const contractName = formState.contractName.trim()
    const assignedQuantity = Number(formState.assignedQuantity)
    const completedQuantity = Number(formState.completedQuantity || 0)
    const dailyCapacity = Number(formState.dailyCapacity)

    if (!contractCode) {
      setFormError('Contract Code is required.')
      return
    }
    if (!contractName) {
      setFormError('Contract Name is required.')
      return
    }
    if (!formState.contractorId) {
      setFormError('Please select a contractor.')
      return
    }
    if (!formState.productId) {
      setFormError('Please select a product.')
      return
    }
    if (!Number.isInteger(assignedQuantity) || assignedQuantity <= 0) {
      setFormError('Assigned Quantity must be a positive whole number.')
      return
    }
    if (
      !Number.isInteger(completedQuantity) ||
      completedQuantity < 0 ||
      completedQuantity > assignedQuantity
    ) {
      setFormError('Completed Quantity must be between 0 and Assigned Quantity.')
      return
    }
    if (!Number.isInteger(dailyCapacity) || dailyCapacity <= 0) {
      setFormError('Daily Capacity must be a positive whole number.')
      return
    }
    if (!formState.startDate || !formState.deliveryDate) {
      setFormError('Start Date and Delivery Date are required.')
      return
    }
    if (formState.deliveryDate < formState.startDate) {
      setFormError('Delivery Date cannot be earlier than Start Date.')
      return
    }

    const duplicateCode = contracts.some(
      (c) =>
        c.contractCode.toLowerCase() === contractCode.toLowerCase() &&
        c.id !== editingContractId
    )
    if (duplicateCode) {
      setFormError(`Contract Code "${contractCode}" already exists.`)
      return
    }

    const payload = {
      contractCode,
      contractName,
      contractorId: formState.contractorId,
      productId: formState.productId,
      assignedQuantity,
      completedQuantity,
      dailyCapacity,
      startDate: formState.startDate,
      deliveryDate: formState.deliveryDate,
      status: formState.status || 'DRAFT',
      remarks: formState.remarks.trim(),
    }

    if (editingContractId) {
      setContracts((prev) =>
        prev.map((c) => (c.id === editingContractId ? { ...c, ...payload } : c))
      )
      setFormState(EMPTY_FORM)
      setEditingContractId(null)
      setShowForm(false)
      setToastMsg(`Contract ${contractCode} updated (frontend preview).`)
      return
    }

    const newContract = {
      id: `con-${Date.now()}`,
      ...payload,
    }
    setContracts((prev) => [newContract, ...prev])
    setFormState(EMPTY_FORM)
    setShowForm(false)
    setStatusFilter('ALL')
    setToastMsg(`Contract ${contractCode} created (frontend preview).`)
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
                placeholder="Search contracts..."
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
                    {stats.inProgress} contracts currently in progress.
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
          {showForm ? (
            /* Create / Edit Contract Form View (fields from Prisma model Contract) */
            <div className="max-w-[920px] mx-auto space-y-5">
              <button
                type="button"
                onClick={handleResetAndCloseForm}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181B] hover:bg-[#222227] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span>←</span>
                <span>Back to Contracts</span>
              </button>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                    <path d="M14 3v5h5" />
                    <path d="M9 13h6M9 17h4" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                    {editingContractId ? 'Edit Contract' : 'Create Production Contract'}
                  </h1>
                  <p className="text-[13px] text-zinc-400 mt-0.5">
                    {editingContractId
                      ? 'Update contract assignment, quantities, schedule, and status'
                      : 'Assign a production contract to a contractor and define delivery schedule'}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmitContract}
                className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 sm:p-6 space-y-5"
              >
                {formError && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-300">
                    {formError}
                  </div>
                )}

                {/* Contract Code + Contract Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Contract Code <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.contractCode}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, contractCode: e.target.value }))
                      }
                      placeholder="e.g. CON-2026-006"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Contract Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.contractName}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, contractName: e.target.value }))
                      }
                      placeholder="e.g. Cotton T-Shirt Production"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Contractor + Product */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Contractor <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={formState.contractorId}
                        onChange={(e) => handleContractorChange(e.target.value)}
                        className="w-full appearance-none rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 pr-9 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        <option value="" className="bg-[#18181B] text-zinc-400">
                          Select contractor
                        </option>
                        {SAMPLE_CONTRACTORS.map((ctr) => (
                          <option key={ctr.id} value={ctr.id} className="bg-[#18181B] text-zinc-100">
                            {ctr.name} (Cap: {ctr.dailyCapacity}/day)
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
                      Product <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={formState.productId}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, productId: e.target.value }))
                        }
                        className="w-full appearance-none rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 pr-9 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        <option value="" className="bg-[#18181B] text-zinc-400">
                          Select product
                        </option>
                        {SAMPLE_PRODUCTS.map((prd) => (
                          <option key={prd.id} value={prd.id} className="bg-[#18181B] text-zinc-100">
                            {prd.productName}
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

                {/* Assigned Quantity + Completed Quantity + Daily Capacity */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Assigned Quantity <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={formState.assignedQuantity}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, assignedQuantity: e.target.value }))
                      }
                      placeholder="e.g. 2000"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Completed Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formState.completedQuantity}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, completedQuantity: e.target.value }))
                      }
                      placeholder="e.g. 0"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Daily Capacity <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={formState.dailyCapacity}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, dailyCapacity: e.target.value }))
                      }
                      placeholder="e.g. 200"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Start Date + Delivery Date + Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Start Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="date"
                      value={formState.startDate}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, startDate: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Delivery Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="date"
                      value={formState.deliveryDate}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, deliveryDate: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                      Status
                    </label>
                    <div className="relative">
                      <select
                        value={formState.status}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, status: e.target.value }))
                        }
                        className="w-full appearance-none rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 pr-9 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        {CONTRACT_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#18181B] text-zinc-100">
                            {opt.label}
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

                {/* Remarks */}
                <div>
                  <label className="block text-[12.5px] font-medium text-zinc-200 mb-1.5">
                    Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={formState.remarks}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, remarks: e.target.value }))
                    }
                    placeholder="Add production specifications, material instructions, or notes..."
                    className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors resize-none"
                  />
                </div>

                {/* Cancel & Create / Save Contract Actions */}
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
                    {editingContractId ? 'Save Changes' : 'Create Contract'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Contracts List View */
            <div className="space-y-5">
              {/* Page Header + Create Contract Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 3v5h5" />
                      <path d="M9 13h6M9 17h4" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                      Our Contracts
                    </h1>
                    <p className="text-[13px] text-zinc-400 mt-0.5">
                      Track and manage your production contracts
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateForm}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B1B1F] hover:bg-[#24242A] border border-white/[0.12] text-[13px] font-medium text-white transition-colors cursor-pointer"
                >
                  <span className="text-[15px] leading-none">+</span>
                  <span>Create Contract</span>
                </button>
              </div>

              {/* 4 Summary KPI Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setStatusFilter('ALL')}
                  className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                    statusFilter === 'ALL'
                      ? 'border-white/[0.16]'
                      : 'border-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1D1D21] border border-white/[0.06] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                      <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                      {stats.total}
                    </div>
                    <div className="text-[12.5px] text-zinc-400 mt-1.5">Total Contracts</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) =>
                      prev === 'IN_PROGRESS' ? 'ALL' : 'IN_PROGRESS'
                    )
                  }
                  className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                    statusFilter === 'IN_PROGRESS'
                      ? 'border-white/[0.2]'
                      : 'border-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                      <polygon points="7 5 19 12 7 19 7 5" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                      {stats.inProgress}
                    </div>
                    <div className="text-[12.5px] text-zinc-400 mt-1.5">In Progress</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) => (prev === 'COMPLETED' ? 'ALL' : 'COMPLETED'))
                  }
                  className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                    statusFilter === 'COMPLETED'
                      ? 'border-white/[0.2]'
                      : 'border-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                      {stats.completed}
                    </div>
                    <div className="text-[12.5px] text-zinc-400 mt-1.5">Completed</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) => (prev === 'DRAFT' ? 'ALL' : 'DRAFT'))
                  }
                  className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                    statusFilter === 'DRAFT' || statusFilter === 'ASSIGNED'
                      ? 'border-white/[0.2]'
                      : 'border-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-400/20 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 2" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                      {stats.pending}
                    </div>
                    <div className="text-[12.5px] text-zinc-400 mt-1.5">Pending</div>
                  </div>
                </button>
              </section>

              {/* Status Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {FILTER_TABS.map((tab) => {
                  const active = statusFilter === tab.value
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setStatusFilter(tab.value)}
                      className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F4F4F5] text-[#111113] border-[#F4F4F5]'
                          : 'bg-[#17171A] text-zinc-300 border-white/[0.08] hover:border-white/[0.16] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              {/* 2-Column Contract Cards Grid */}
              {filteredContracts.length === 0 ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center">
                  <p className="text-sm text-zinc-300 font-medium">
                    No matching contracts found
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('ALL')
                      setSearchQuery('')
                    }}
                    className="mt-3 px-4 py-1.5 rounded-lg bg-[#222227] text-xs text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {filteredContracts.map((contract) => {
                    const statusMeta = getStatusMeta(contract.status)

                    return (
                      <article
                        key={contract.id}
                        className="rounded-2xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.14] p-4 flex flex-col justify-between gap-4 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row gap-4">
                          {/* Left Garment Artwork */}
                          <div className="w-full sm:w-[155px] h-[145px] rounded-xl overflow-hidden bg-[#1B1B1E] border border-white/[0.06] shrink-0">
                            <ContractGarmentArtwork type={contract.artworkType} />
                          </div>

                          {/* Right Metadata */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h2 className="text-[16px] font-semibold text-white tracking-tight truncate">
                                  {contract.contractCode}
                                </h2>
                                <p className="text-[12.5px] text-zinc-400 truncate mt-0.5">
                                  {contract.contractName}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusMeta.pill}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`}
                                />
                                <span>{statusMeta.label}</span>
                              </span>
                            </div>

                            <div className="mt-3 space-y-1.5 text-[12px]">
                              <div className="flex items-center gap-2 text-zinc-400">
                                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                  <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                                </svg>
                                <span className="w-20 shrink-0">Product</span>
                                <span className="text-zinc-200 font-medium truncate">
                                  : {contract.productName}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-zinc-400">
                                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                  <circle cx="12" cy="8" r="4" />
                                  <path d="M5 20a7 7 0 0 1 14 0" />
                                </svg>
                                <span className="w-20 shrink-0">Contractor</span>
                                <span className="text-zinc-200 truncate">
                                  : {contract.contractorName}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-zinc-400">
                                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                  <rect x="3" y="4" width="18" height="17" rx="2" />
                                  <path d="M8 2v4M16 2v4M3 10h18" />
                                </svg>
                                <span className="w-20 shrink-0">Duration</span>
                                <span className="text-zinc-200 truncate">
                                  : {contract.durationLabel}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-zinc-400">
                                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                                  <path d="M6 8h12l1 12H5L6 8Z" />
                                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                                </svg>
                                <span className="w-20 shrink-0">Quantity</span>
                                <span className="text-zinc-200 font-medium truncate">
                                  : {Number(contract.assignedQuantity).toLocaleString('en-IN')} pieces
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress Bar + Action Buttons */}
                        <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 flex-1 min-w-[190px]">
                            <span className="text-[12px] font-medium text-zinc-300 whitespace-nowrap tabular-nums">
                              Progress: {contract.progressPct}%
                            </span>
                            <div className="flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden max-w-[170px]">
                              <div
                                className={`h-full rounded-full transition-all ${statusMeta.bar}`}
                                style={{ width: `${contract.progressPct}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEditContract(contract)}
                              title={`Edit ${contract.contractCode}`}
                              aria-label={`Edit ${contract.contractCode}`}
                              className="p-1.5 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                            >
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedContract(contract)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-[12px] font-medium text-zinc-100 transition-colors cursor-pointer"
                            >
                              <span>View Details →</span>
                            </button>
                          </div>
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

      {/* Contract Details Modal */}
      {selectedContract && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedContract(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#161619] border border-white/[0.1] p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-400">{selectedContract.contractCode}</div>
                <h3 className="text-lg font-semibold text-white">
                  {selectedContract.contractName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedContract(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-[#121215] border border-white/[0.06] p-3.5 text-xs">
              <div>
                <div className="text-zinc-500">Product</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {selectedContract.productName}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Contractor</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {selectedContract.contractorName}
                </div>
                <div className="text-[11px] text-zinc-400">{selectedContract.contractorMobile}</div>
              </div>
              <div>
                <div className="text-zinc-500">Status</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {getStatusMeta(selectedContract.status).label}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Assigned Qty</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {Number(selectedContract.assignedQuantity).toLocaleString('en-IN')} pcs
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Completed Qty</div>
                <div className="font-medium text-emerald-400 mt-0.5">
                  {Number(selectedContract.completedQuantity).toLocaleString('en-IN')} pcs (
                  {selectedContract.progressPct}%)
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Daily Capacity</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {Number(selectedContract.dailyCapacity).toLocaleString('en-IN')} pcs/day
                </div>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <div className="text-zinc-500">Duration</div>
                <div className="font-medium text-zinc-100 mt-0.5">
                  {selectedContract.durationLabel}
                </div>
              </div>
              {selectedContract.remarks && (
                <div className="col-span-2 sm:col-span-3">
                  <div className="text-zinc-500">Remarks</div>
                  <div className="text-zinc-300 mt-0.5 leading-relaxed">
                    {selectedContract.remarks}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleStartEditContract(selectedContract)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-xs font-medium text-zinc-200 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                <span>Edit Contract</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedContract(null)}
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

export default CompanyContracts
