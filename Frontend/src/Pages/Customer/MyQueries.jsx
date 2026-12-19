import axios from 'axios'
import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PolicySidebarLinks from '../About/PolicySidebarLinks'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/customer/dashboard' },
  { id: 'catalog', label: 'Product Catalog', path: '/customer/product-catalog' },
  { id: 'submit-query', label: 'Submit Query', path: '/customer/submit-query' },
  { id: 'my-queries', label: 'My Queries', path: '/customer/my-queries' },
  { id: 'quotations', label: 'Quotations', path: '/customer/quotations' },
  { id: 'my-orders', label: 'My Orders', path: '/customer/my-orders' },
]

const INITIAL_QUERIES = [
  {
    id: 'QRY-2025-0125',
    product: 'Cotton T-Shirt',
    specs: '180 GSM • White',
    fabric: '100% Cotton',
    gsm: '180 GSM',
    color: 'White',
    colorHex: '#F4F4F5',
    sizes: ['S', 'M', 'L', 'XL'],
    quantity: '5,000 pcs',
    rawQuantity: 5000,
    requestedDelivery: 'Jan 20, 2026',
    status: 'Quotation Pending',
    updatedOn: 'Dec 5, 2025',
    customization: 'Yes - Logo Printing',
    notes: 'Packed in individual polybags with size stickers.',
    thumbType: 'tee-white',
  },
  {
    id: 'QRY-2025-0124',
    product: 'Polo T-Shirt',
    specs: '220 GSM • Black',
    fabric: '100% Cotton Piqué',
    gsm: '220 GSM',
    color: 'Black',
    colorHex: '#18181B',
    sizes: ['M', 'L', 'XL'],
    quantity: '2,000 pcs',
    rawQuantity: 2000,
    requestedDelivery: 'Jan 18, 2026',
    status: 'Quotation Received',
    updatedOn: 'Dec 3, 2025',
    customization: 'Yes - Embroidery',
    notes: 'Left chest tonal embroidery, 2-button placket.',
    thumbType: 'polo-black',
  },
  {
    id: 'QRY-2025-0123',
    product: 'Hoodie',
    specs: '300 GSM • Maroon',
    fabric: 'Cotton Blend Fleece',
    gsm: '300 GSM',
    color: 'Maroon',
    colorHex: '#5B1A24',
    sizes: ['M', 'L', 'XL', 'XXL'],
    quantity: '1,000 pcs',
    rawQuantity: 1000,
    requestedDelivery: 'Jan 25, 2026',
    status: 'Under Review',
    updatedOn: 'Dec 1, 2025',
    customization: 'Yes - Screen Printing',
    notes: 'Brushed interior fleece with matching drawstrings.',
    thumbType: 'hoodie-maroon',
  },
  {
    id: 'QRY-2025-0122',
    product: 'Round Neck T-Shirt',
    specs: '160 GSM • Navy Blue',
    fabric: '100% Combed Cotton',
    gsm: '160 GSM',
    color: 'Navy Blue',
    colorHex: '#1D2948',
    sizes: ['S', 'M', 'L', 'XL'],
    quantity: '3,000 pcs',
    rawQuantity: 3000,
    requestedDelivery: 'Jan 17, 2026',
    status: 'Quotation Received',
    updatedOn: 'Nov 28, 2025',
    customization: 'No Customization',
    notes: 'Pre-shrunk bio-washed fabric finish.',
    thumbType: 'tee-navy',
  },
  {
    id: 'QRY-2025-0121',
    product: 'Sweatshirt',
    specs: '280 GSM • Grey',
    fabric: 'Cotton Blend French Terry',
    gsm: '280 GSM',
    color: 'Grey',
    colorHex: '#9CA3AF',
    sizes: ['S', 'M', 'L'],
    quantity: '1,500 pcs',
    rawQuantity: 1500,
    requestedDelivery: 'Jan 22, 2026',
    status: 'Converted to Order',
    updatedOn: 'Nov 25, 2025',
    customization: 'Yes - Custom Woven Label',
    notes: 'Converted to Order #ORD-1021.',
    thumbType: 'sweatshirt-grey',
  },
]

function NavIcon({ id, active }) {
  const stroke = active ? '#FFFFFF' : '#8E8E95'
  switch (id) {
    case 'dashboard':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
        </svg>
      )
    case 'catalog':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      )
    case 'submit-query':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      )
    case 'my-queries':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 6h13M8 12h13M8 18h13" />
          <circle cx="4" cy="6" r="1" fill={stroke} />
          <circle cx="4" cy="12" r="1" fill={stroke} />
          <circle cx="4" cy="18" r="1" fill={stroke} />
        </svg>
      )
    case 'quotations':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
          <circle cx="7" cy="7" r="1.3" fill={stroke} />
        </svg>
      )
    case 'my-orders':
    default:
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
        </svg>
      )
  }
}

function HelpBannerBackdrop() {
  return (
    <svg
      viewBox="0 0 220 130"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-65"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mqHelpBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A2C32" />
          <stop offset="55%" stopColor="#1A1B1F" />
          <stop offset="100%" stopColor="#121215" />
        </linearGradient>
        <linearGradient id="mqHelpFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141417" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <rect width="220" height="130" fill="url(#mqHelpBg)" />
      <path d="M-10 40 C55 15, 130 55, 230 15" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="14" />
      <path d="M-10 85 C70 50, 145 90, 230 55" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="16" />
      <rect width="220" height="130" fill="url(#mqHelpFade)" />
    </svg>
  )
}

function GarmentThumb({ type }) {
  switch (type) {
    case 'tee-white':
      return (
        <div className="w-9 h-9 rounded-lg bg-[#E4E4E7] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
              fill="#FFFFFF"
              stroke="#A1A1AA"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
    case 'polo-black':
      return (
        <div className="w-9 h-9 rounded-lg bg-[#E4E4E7] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8L12 7.2 8.5 4.5Z"
              fill="#18181B"
              stroke="#09090B"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path d="M12 7.2v3" stroke="#52525B" strokeWidth="0.9" />
          </svg>
        </div>
      )
    case 'hoodie-maroon':
      return (
        <div className="w-9 h-9 rounded-lg bg-[#E4E4E7] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 5.2 5.2 6.8 3.5 16.5l2.2.4 1.3-6.5V19.5h10v-9.1l1.3 6.5 2.2-.4-1.7-9.7-3.3-1.6a3.5 3.5 0 0 1-7 0Z"
              fill="#5B1A24"
              stroke="#3B0D14"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path d="M8.8 5.2a3.2 3.2 0 0 1 6.4 0" fill="#46131B" stroke="#3B0D14" strokeWidth="0.8" />
          </svg>
        </div>
      )
    case 'tee-navy':
      return (
        <div className="w-9 h-9 rounded-lg bg-[#E4E4E7] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
              fill="#1E2948"
              stroke="#11182C"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
    case 'sweatshirt-grey':
    default:
      return (
        <div className="w-9 h-9 rounded-lg bg-[#E4E4E7] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5.2 6.2 3.5 16.2l2.2.4 1.3-6.4V19.5h10v-9.3l1.3 6.4 2.2-.4-1.7-10-3.3-1.7a3.6 3.6 0 0 1-7 0Z"
              fill="#9CA3AF"
              stroke="#6B7280"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
  }
}

function formatQueryDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function mapQueryStatus(status) {
  switch (status) {
    case 'QUERY_SENT':
      return 'Quotation Pending'
    case 'UNDER_REVIEW':
      return 'Under Review'
    case 'QUOTATION_RECEIVED':
      return 'Quotation Received'
    case 'QUOTATION_ACCEPTED':
      return 'Converted to Order'
    case 'QUOTATION_REJECTED':
      return 'Rejected'
    default:
      return status || 'Quotation Pending'
  }
}

function inferThumbType(productName = '', firstColor = '') {
  const name = productName.toLowerCase()
  const color = firstColor.toLowerCase()
  if (name.includes('polo')) return 'polo-black'
  if (name.includes('hoodie')) return 'hoodie-maroon'
  if (name.includes('sweatshirt')) return 'sweatshirt-grey'
  if (name.includes('round') || color.includes('1d2948') || color.includes('1e2a4a')) return 'tee-navy'
  return 'tee-white'
}

function normalizeQuery(row) {
  const productName =
    typeof row.product === 'string'
      ? row.product
      : row.product?.productName || row.productName || 'Manufacturing Query'

  const fabric = row.fabricComposition || row.fabric || '—'
  const gsm =
    row.gsm != null && row.gsm !== ''
      ? String(row.gsm).toUpperCase().includes('GSM')
        ? String(row.gsm)
        : `${row.gsm} GSM`
      : '—'

  const colors =
    Array.isArray(row.colors) && row.colors.length > 0
      ? row.colors
      : row.colorHex
        ? [row.colorHex]
        : []

  const quantityDisplay =
    typeof row.quantity === 'number'
      ? `${row.quantity.toLocaleString('en-IN')} pcs`
      : row.quantity || '—'

  const requestedDelivery = formatQueryDate(
    row.proposedDeliveryDate || row.requestedDelivery
  )
  const updatedOn = formatQueryDate(row.updatedAt || row.updatedOn)
  const status = mapQueryStatus(row.status)
  const sizes = Array.isArray(row.sizes) ? row.sizes : []
  const notes = row.additionalRequirements || row.notes || 'No additional requirements.'

  return {
    ...row,
    id: row.id,
    displayId: row.queryCode || row.id,
    productName,
    fabric,
    gsm,
    colors,
    colorLabel: row.color || (colors.length > 0 ? colors.join(', ') : '—'),
    sizes,
    quantityDisplay,
    requestedDelivery,
    updatedOn,
    status,
    customization: row.customization || 'None',
    notes,
    thumbType: row.thumbType || inferThumbType(productName, colors[0] || ''),
  }
}

function getStatusPillStyle(status) {
  switch (status) {
    case 'Quotation Pending':
      return {
        pill: 'bg-blue-500/10 text-blue-300 border-blue-400/20',
        dot: 'bg-blue-400',
      }
    case 'Under Review':
      return {
        pill: 'bg-amber-500/10 text-amber-300 border-amber-400/20',
        dot: 'bg-amber-400',
      }
    case 'Rejected':
      return {
        pill: 'bg-rose-500/10 text-rose-300 border-rose-400/20',
        dot: 'bg-rose-400',
      }
    case 'Quotation Received':
    case 'Converted to Order':
    default:
      return {
        pill: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/20',
        dot: 'bg-emerald-400',
      }
  }
}

const MyQueries = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [queries, setQueries] = useState(INITIAL_QUERIES)
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedQuery, setSelectedQuery] = useState(null)
  const [openMenuId, setOpenMenuId] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [toastMsg])

  useEffect(() => {
    const closeMenus = () => setOpenMenuId(null)
    window.addEventListener('click', closeMenus)
    return () => window.removeEventListener('click', closeMenus)
  }, [])

  const normalizedQueries = useMemo(
    () => (Array.isArray(queries) ? queries.map(normalizeQuery) : []),
    [queries]
  )

  const stats = useMemo(() => {
    const total = normalizedQueries.length
    const underReview = normalizedQueries.filter(
      (q) => q.status === 'Under Review' || q.status === 'Quotation Pending'
    ).length
    const quotationReceived = normalizedQueries.filter((q) => q.status === 'Quotation Received').length
    const converted = normalizedQueries.filter((q) => q.status === 'Converted to Order').length
    return { total, underReview, quotationReceived, converted }
  }, [normalizedQueries])

  const filteredQueries = useMemo(() => {
    if (statusFilter === 'All') return normalizedQueries
    if (statusFilter === 'Under Review') {
      return normalizedQueries.filter(
        (q) => q.status === 'Under Review' || q.status === 'Quotation Pending'
      )
    }
    return normalizedQueries.filter((q) => q.status === statusFilter)
  }, [normalizedQueries, statusFilter])

  const handleToggleFilter = (target) => {
    setStatusFilter((prev) => (prev === target ? 'All' : target))
  }

  const handleCancelQuery = (queryId) => {
    setQueries((prev) => prev.filter((q) => q.id !== queryId))
    setOpenMenuId(null)
    if (selectedQuery?.id === queryId) {
      setSelectedQuery(null)
    }
    setToastMsg(`Removed ${queryId} (frontend preview).`)
  }

  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/data/queries`, {
          withCredentials: true,
        })
        if (Array.isArray(res.data?.data)) {
          setQueries(res.data.data)
        }
      } catch (err) {
        console.log(err)
      }
    }

    fetchQueries()
  }, [])

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-100 flex font-sans antialiased selection:bg-zinc-700 selection:text-white">
      {/* Mobile sidebar backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[232px] bg-[#111113] border-r border-white/[0.07] flex flex-col justify-between px-3.5 py-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2 mb-7">
            <svg className="w-8 h-8 text-white shrink-0" viewBox="0 0 36 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 4.5a2 2 0 1 1 3.8.8c0 1.1-1 1.6-1.8 2.1v1.2" />
              <path d="M11 8.6 6 11.4 3.5 16l3.2 1.8 1.5-2.6V27h19.6V15.2l1.5 2.6L32.5 16 30 11.4l-5-2.8a7.4 7.4 0 0 1-14 0Z" />
            </svg>
            <div className="leading-tight">
              <div className="text-[19px] font-semibold tracking-tight text-white">KnitOps</div>
              <div className="text-[11px] text-zinc-400">Customer Portal</div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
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
            <PolicySidebarLinks onNavigate={() => setMobileMenuOpen(false)} />
          </nav>
        </div>

        {/* Bottom Support Card */}
        <div className="mt-6">
          <div className="rounded-2xl bg-[#151518] border border-white/[0.08] overflow-hidden relative p-4 pt-12">
            <HelpBannerBackdrop />
            <div className="relative z-10">
              <div className="text-[14.5px] font-semibold text-white">Need help?</div>
              <p className="text-[12px] text-zinc-400 mt-0.5">
                Contact our support team
              </p>
              <button
                type="button"
                onClick={() => setToastMsg('Support dialog preview (frontend only).')}
                className="mt-3.5 w-full py-2 px-3 rounded-xl bg-[#18181B]/95 hover:bg-[#222227] border border-white/[0.14] text-[12.5px] font-medium text-zinc-100 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
                  <rect x="2" y="13" width="4" height="6" rx="1.5" />
                  <rect x="18" y="13" width="4" height="6" rx="1.5" />
                </svg>
                <span>Get Help</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between lg:justify-end gap-4 bg-[#0D0D0F] relative z-20">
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
                    Quotation received for QRY-2025-0124.
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    QRY-2025-0123 moved to Under Review.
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
              <span className="w-8 h-8 rounded-full bg-[#2A2A2E] border border-white/[0.1] flex items-center justify-center text-xs font-semibold text-zinc-200">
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
                  <div className="text-zinc-500">Customer Account</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    navigate('/customer/dashboard')
                  }}
                  className="w-full text-left px-3.5 py-2 text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false)
                    setToastMsg('Signed out action (frontend preview).')
                  }}
                  className="w-full text-left px-3.5 py-2 text-zinc-400 hover:text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
                My Queries
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                Track the status of your manufacturing queries and get the latest updates.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/customer/submit-query')}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-[13px] font-semibold transition-colors cursor-pointer shadow-lg"
            >
              <span>+</span>
              <span>New Query</span>
            </button>
          </div>

          {/* 4 Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 transition-colors cursor-pointer ${
                statusFilter === 'All'
                  ? 'border-white/[0.14]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#202024] border border-white/[0.06] flex items-center justify-center mb-3.5">
                <svg className="w-[17px] h-[17px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                  <path d="M14 3v5h5" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
              </div>
              <div className="text-[24px] font-semibold text-white leading-none tabular-nums">
                {stats.total}
              </div>
              <div className="text-[12.5px] text-zinc-400 mt-1.5">Total Queries</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleFilter('Under Review')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 transition-colors cursor-pointer ${
                statusFilter === 'Under Review'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#202024] border border-white/[0.06] flex items-center justify-center mb-3.5">
                <svg className="w-[17px] h-[17px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 2" />
                </svg>
              </div>
              <div className="text-[24px] font-semibold text-white leading-none tabular-nums">
                {stats.underReview}
              </div>
              <div className="text-[12.5px] text-zinc-400 mt-1.5">Under Review</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleFilter('Quotation Received')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 transition-colors cursor-pointer ${
                statusFilter === 'Quotation Received'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#202024] border border-white/[0.06] flex items-center justify-center mb-3.5">
                <svg className="w-[17px] h-[17px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <div className="text-[24px] font-semibold text-white leading-none tabular-nums">
                {stats.quotationReceived}
              </div>
              <div className="text-[12.5px] text-zinc-400 mt-1.5">Quotation Received</div>
            </button>

            <button
              type="button"
              onClick={() => handleToggleFilter('Converted to Order')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 transition-colors cursor-pointer ${
                statusFilter === 'Converted to Order'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-[#202024] border border-white/[0.06] flex items-center justify-center mb-3.5">
                <svg className="w-[17px] h-[17px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                  <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
                </svg>
              </div>
              <div className="text-[24px] font-semibold text-white leading-none tabular-nums">
                {stats.converted}
              </div>
              <div className="text-[12.5px] text-zinc-400 mt-1.5">Converted to Order</div>
            </button>
          </section>

          {/* Queries Table Card */}
          <section className="rounded-2xl bg-[#151517] border border-white/[0.07] overflow-hidden">
            {statusFilter !== 'All' && (
              <div className="px-5 py-2.5 bg-[#19191D] border-b border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-zinc-300">
                  Filtered by: <span className="font-semibold text-white">{statusFilter}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setStatusFilter('All')}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  Clear filter
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[12.5px] font-medium text-zinc-400">
                    <th className="py-3.5 pl-6 pr-4">Query ID</th>
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Quantity</th>
                    <th className="py-3.5 px-4">Requested Delivery</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Updated On</th>
                    <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredQueries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-zinc-500">
                        No queries match this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredQueries.map((row) => {
                      const badge = getStatusPillStyle(row.status)
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-4 pl-6 pr-4 text-[13px] font-medium text-zinc-100 whitespace-nowrap font-mono">
                            {row.displayId}
                          </td>

                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <GarmentThumb type={row.thumbType} />
                              <div>
                                <div className="text-[13.5px] font-medium text-white leading-snug">
                                  {row.productName}
                                </div>
                                <div className="text-[11.5px] text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                                  <span>{row.gsm}</span>
                                  {row.colors.length > 0 && (
                                    <>
                                      <span>•</span>
                                      <span className="inline-flex items-center gap-1">
                                        {row.colors.map((hex) => (
                                          <span
                                            key={hex}
                                            title={hex}
                                            className="w-2.5 h-2.5 rounded-full border border-white/25 inline-block"
                                            style={{ backgroundColor: hex }}
                                          />
                                        ))}
                                      </span>
                                      <span>{row.colorLabel}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-4 text-[13px] text-zinc-200 whitespace-nowrap">
                            {row.quantityDisplay}
                          </td>

                          <td className="py-4 px-4 text-[13px] text-zinc-200 whitespace-nowrap">
                            {row.requestedDelivery}
                          </td>

                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11.5px] font-medium border ${badge.pill}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                              <span>{row.status}</span>
                            </span>
                          </td>

                          <td className="py-4 px-4 text-[13px] text-zinc-300 whitespace-nowrap">
                            {row.updatedOn}
                          </td>

                          <td className="py-4 pl-4 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2 relative">
                              <button
                                type="button"
                                onClick={() => setSelectedQuery(row)}
                                className="px-3.5 py-1.5 rounded-lg bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.08] text-[12px] font-medium text-zinc-200 transition-colors cursor-pointer"
                              >
                                View Details
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setOpenMenuId((prev) => (prev === row.id ? null : row.id))
                                }}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                                aria-label={`More actions for ${row.id}`}
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                  <circle cx="12" cy="5.5" r="1.5" />
                                  <circle cx="12" cy="12" r="1.5" />
                                  <circle cx="12" cy="18.5" r="1.5" />
                                </svg>
                              </button>

                              {openMenuId === row.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute right-0 top-9 z-30 w-44 rounded-xl bg-[#1A1A1E] border border-white/[0.1] py-1 text-left shadow-2xl text-xs"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedQuery(row)
                                      setOpenMenuId(null)
                                    }}
                                    className="w-full text-left px-3.5 py-2 text-zinc-200 hover:bg-white/[0.05] cursor-pointer"
                                  >
                                    View Details
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null)
                                      navigate('/customer/submit-query', {
                                        state: {
                                          product: {
                                            name: row.productName,
                                            fabric: row.fabric,
                                            gsmValue: parseInt(row.gsm, 10) || 180,
                                          },
                                        },
                                      })
                                    }}
                                    className="w-full text-left px-3.5 py-2 text-zinc-200 hover:bg-white/[0.05] cursor-pointer"
                                  >
                                    Duplicate Query
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCancelQuery(row.id)}
                                    className="w-full text-left px-3.5 py-2 text-rose-400 hover:bg-white/[0.05] cursor-pointer"
                                  >
                                    Remove Draft
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-6 py-4 border-t border-white/[0.06] flex items-center justify-between gap-4">
              <div className="text-[12px] text-zinc-400">
                Showing {filteredQueries.length === 0 ? 0 : 1}–{filteredQueries.length} of {queries.length} queries
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled
                  className="w-7 h-7 rounded-lg bg-[#1A1A1E] border border-white/[0.07] text-zinc-500 flex items-center justify-center text-xs cursor-not-allowed"
                  aria-label="Previous page"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="w-7 h-7 rounded-lg bg-[#232328] border border-white/[0.14] text-white flex items-center justify-center text-xs font-medium cursor-pointer"
                >
                  1
                </button>
                <button
                  type="button"
                  disabled
                  className="w-7 h-7 rounded-lg bg-[#1A1A1E] border border-white/[0.07] text-zinc-500 flex items-center justify-center text-xs cursor-not-allowed"
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Query Details Modal (Frontend-only) */}
      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedQuery(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#161618] border border-white/[0.1] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <GarmentThumb type={selectedQuery.thumbType} />
                <div>
                  <div className="text-xs font-mono text-zinc-400">{selectedQuery.displayId}</div>
                  <h3 className="text-lg font-semibold text-white">{selectedQuery.productName}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuery(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close query details"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Quantity</div>
                <div className="text-xs font-medium text-white mt-0.5">{selectedQuery.quantityDisplay}</div>
              </div>
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Fabric &amp; GSM</div>
                <div className="text-xs font-medium text-white mt-0.5">
                  {selectedQuery.fabric} · {selectedQuery.gsm}
                </div>
              </div>
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Requested Delivery</div>
                <div className="text-xs font-medium text-white mt-0.5">
                  {selectedQuery.requestedDelivery}
                </div>
              </div>
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Color</div>
                <div className="text-xs font-medium text-white mt-1 flex items-center gap-1.5 flex-wrap">
                  {selectedQuery.colors.length === 0 ? (
                    <span className="text-zinc-400">—</span>
                  ) : (
                    selectedQuery.colors.map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08]"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/25 inline-block shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="font-mono text-[11px]">{hex}</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Sizes</div>
                <div className="text-xs font-medium text-white mt-0.5">
                  {selectedQuery.sizes.length > 0 ? selectedQuery.sizes.join(', ') : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
                <div className="text-[10.5px] text-zinc-500">Customization</div>
                <div className="text-xs font-medium text-white mt-0.5">
                  {selectedQuery.customization}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-3">
              <div className="text-[10.5px] text-zinc-500 mb-1">Additional Requirements</div>
              <p className="text-xs text-zinc-300 leading-relaxed">{selectedQuery.notes}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-zinc-500">Updated on {selectedQuery.updatedOn}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedQuery(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedQuery
                    setSelectedQuery(null)
                    navigate('/customer/submit-query', {
                      state: {
                        product: {
                          name: target.productName,
                          fabric: target.fabric,
                          gsmValue: parseInt(target.gsm, 10) || 180,
                        },
                      },
                    })
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#111113] bg-zinc-100 hover:bg-white cursor-pointer"
                >
                  Reorder / Duplicate →
                </button>
              </div>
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

export default MyQueries
