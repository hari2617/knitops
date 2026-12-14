import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/customer/dashboard' },
  { id: 'catalog', label: 'Product Catalog', path: '/customer/product-catalog' },
  { id: 'submit-query', label: 'Submit Query', path: '/customer/submit-query' },
  { id: 'my-queries', label: 'My Queries', path: '/customer/my-queries' },
  { id: 'quotations', label: 'Quotations', path: '/customer/quotations' },
  { id: 'my-orders', label: 'My Orders', path: '/customer/my-orders' },
]

const INITIAL_QUOTATIONS = [
  {
    id: 'QT-2025-0125',
    queryId: 'QRY-2025-0125',
    submittedOn: 'Jan 10, 2026',
    product: 'Cotton T-Shirt',
    qtyLabel: 'Qty: 5,000 pcs • Sizes: S, M, L, XL',
    requestedDelivery: 'Jan 20, 2026',
    status: 'Response Received',
    respondedAt: 'Jan 11, 2026 • 04:30 PM',
    companyHeadline: 'We can fulfill your request!',
    expectedDelivery: 'Jan 18, 2026',
    deliveryNote: '(2 days earlier than requested)',
    pricePerPiece: 195,
    totalFormatted: '₹9,75,000',
    thumbType: 'tee-white',
    footerNote:
      'If you accept, your quotation will be confirmed as an official manufacturing order.',
  },
  {
    id: 'QT-2025-0124',
    queryId: 'QRY-2025-0124',
    submittedOn: 'Dec 01, 2025',
    product: 'Polo T-Shirt',
    qtyLabel: 'Qty: 2,000 pcs • Sizes: M, L, XL',
    requestedDelivery: 'Jan 18, 2026',
    status: 'Response Received',
    respondedAt: 'Dec 03, 2025 • 11:15 AM',
    companyHeadline: 'We can fulfill your request!',
    expectedDelivery: 'Jan 17, 2026',
    deliveryNote: '(1 day earlier than requested)',
    pricePerPiece: 340,
    totalFormatted: '₹6,80,000',
    thumbType: 'polo-black',
    footerNote:
      'If you accept, your quotation will be confirmed as an official manufacturing order.',
  },
  {
    id: 'QT-2025-0122',
    queryId: 'QRY-2025-0122',
    submittedOn: 'Nov 26, 2025',
    product: 'Round Neck T-Shirt',
    qtyLabel: 'Qty: 3,000 pcs • Sizes: S, M, L, XL',
    requestedDelivery: 'Jan 17, 2026',
    status: 'Response Received',
    respondedAt: 'Nov 28, 2025 • 02:45 PM',
    companyHeadline: 'We can fulfill your request!',
    expectedDelivery: 'Jan 17, 2026',
    deliveryNote: '(On requested date)',
    pricePerPiece: 175,
    totalFormatted: '₹5,25,000',
    thumbType: 'tee-navy',
    footerNote:
      'If you accept, your quotation will be confirmed as an official manufacturing order.',
  },
  {
    id: 'QT-2025-0121',
    queryId: 'QRY-2025-0121',
    submittedOn: 'Nov 22, 2025',
    product: 'Sweatshirt',
    qtyLabel: 'Qty: 1,500 pcs • Sizes: S, M, L',
    requestedDelivery: 'Jan 22, 2026',
    status: 'Accepted',
    respondedAt: 'Nov 25, 2025 • 05:10 PM',
    companyHeadline: 'Quotation accepted — Order #ORD-1021 confirmed',
    expectedDelivery: 'Jan 20, 2026',
    deliveryNote: '(2 days earlier than requested)',
    pricePerPiece: 520,
    totalFormatted: '₹7,80,000',
    thumbType: 'sweatshirt-grey',
    footerNote: 'Quotation confirmed. Production slot has been scheduled.',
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 6h13M8 12h13M8 18h13" />
          <circle cx="4" cy="6" r="1" fill={stroke} />
          <circle cx="4" cy="12" r="1" fill={stroke} />
          <circle cx="4" cy="18" r="1" fill={stroke} />
        </svg>
      )
    case 'quotations':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="7" r="1.4" fill={active ? '#232327' : stroke} />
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

function GarmentThumb({ type }) {
  switch (type) {
    case 'tee-white':
      return (
        <div className="w-[74px] h-[74px] rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
          <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
              fill="#FFFFFF"
              stroke="#A1A1AA"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <path d="M9.6 4.8a2.7 2.7 0 0 0 4.8 0" stroke="#D4D4D8" strokeWidth="0.7" />
          </svg>
        </div>
      )
    case 'polo-black':
      return (
        <div className="w-[74px] h-[74px] rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8L12 7.2 8.5 4.5Z"
              fill="#18181B"
              stroke="#09090B"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <path d="M12 7.2v3" stroke="#52525B" strokeWidth="0.8" />
          </svg>
        </div>
      )
    case 'tee-navy':
      return (
        <div className="w-[74px] h-[74px] rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
              fill="#1E2948"
              stroke="#11182C"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
    case 'sweatshirt-grey':
    default:
      return (
        <div className="w-[74px] h-[74px] rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
          <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
            <path
              d="M8.5 4.5 5.2 6.2 3.5 16.2l2.2.4 1.3-6.4V19.5h10v-9.3l1.3 6.4 2.2-.4-1.7-10-3.3-1.7a3.6 3.6 0 0 1-7 0Z"
              fill="#9CA3AF"
              stroke="#6B7280"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )
  }
}

function formatDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDateTime(value) {
  if (!value) return '—'
  if (typeof value === 'string' && value.includes('•')) return value
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  const datePart = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timePart = parsed.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${datePart} • ${timePart}`
}

function computeDeliveryNote(expectedVal, requestedVal) {
  if (!expectedVal || !requestedVal) return ''
  const exp = new Date(expectedVal)
  const req = new Date(requestedVal)
  if (Number.isNaN(exp.getTime()) || Number.isNaN(req.getTime())) return ''
  const expUtc = Date.UTC(exp.getFullYear(), exp.getMonth(), exp.getDate())
  const reqUtc = Date.UTC(req.getFullYear(), req.getMonth(), req.getDate())
  const diffDays = Math.round((reqUtc - expUtc) / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return '(On requested date)'
  if (diffDays > 0) return `(${diffDays} ${diffDays === 1 ? 'day' : 'days'} earlier than requested)`
  const late = Math.abs(diffDays)
  return `(${late} ${late === 1 ? 'day' : 'days'} after requested)`
}

function mapQuotationStatus(status) {
  switch (status) {
    case 'QUOTATION_ACCEPTED':
      return 'Accepted'
    case 'QUOTATION_REJECTED':
      return 'Rejected'
    case 'QUOTATION_RECEIVED':
    case 'QUERY_SENT':
    case 'UNDER_REVIEW':
      return 'Response Received'
    default:
      return status || 'Response Received'
  }
}

function inferThumbType(productName = '', firstColor = '') {
  const name = productName.toLowerCase()
  const color = firstColor.toLowerCase()
  if (name.includes('polo')) return 'polo-black'
  if (name.includes('sweatshirt')) return 'sweatshirt-grey'
  if (name.includes('round') || color.includes('1d2948') || color.includes('1e2a4a')) return 'tee-navy'
  return 'tee-white'
}

function formatINR(value) {
  if (value == null || value === '') return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return `₹${num.toLocaleString('en-IN')}`
}

function normalizeQuotation(row) {
  const q = row.query || {}
  const displayQueryId = q.queryCode || row.queryCode || row.queryId || row.id
  const submittedOn = formatDate(q.submittedAt || row.submittedOn)

  const product =
    typeof row.product === 'string'
      ? row.product
      : q.product?.productName || row.product?.productName || q.productName || 'Manufacturing Query'

  const rawQty = q.quantity ?? row.quantity
  const sizes = Array.isArray(q.sizes) ? q.sizes : Array.isArray(row.sizes) ? row.sizes : []
  const qtyText =
    typeof rawQty === 'number'
      ? `Qty: ${rawQty.toLocaleString('en-IN')} pcs`
      : rawQty
        ? `Qty: ${rawQty}`
        : null
  const sizesText = sizes.length > 0 ? `Sizes: ${sizes.join(', ')}` : null
  const qtyLabel =
    row.qtyLabel || [qtyText, sizesText].filter(Boolean).join(' • ') || 'Custom Specifications'

  const requestedDeliveryRaw = q.proposedDeliveryDate || row.requestedDelivery
  const expectedDeliveryRaw = row.expectedDeliveryDate || row.expectedDelivery

  const requestedDelivery = formatDate(requestedDeliveryRaw)
  const expectedDelivery = formatDate(expectedDeliveryRaw)
  const deliveryNote =
    row.deliveryNote || computeDeliveryNote(expectedDeliveryRaw, requestedDeliveryRaw)

  const status = mapQuotationStatus(row.status || q.status)
  const respondedAt = formatDateTime(row.respondedAt)

  const unitPriceNum = row.quotedUnitPrice ?? row.pricePerPiece
  const pricePerPiece =
    unitPriceNum != null && !Number.isNaN(Number(unitPriceNum))
      ? Number(unitPriceNum).toLocaleString('en-IN')
      : '—'

  const totalFormatted =
    row.totalFormatted ||
    formatINR(
      row.totalQuotedPrice != null
        ? row.totalQuotedPrice
        : unitPriceNum != null && typeof rawQty === 'number'
          ? Number(unitPriceNum) * rawQty
          : null
    )

  const companyHeadline =
    row.companyHeadline ||
    row.companyRemarks ||
    (status === 'Accepted'
      ? 'Quotation accepted — Order confirmed!'
      : status === 'Rejected'
        ? 'Quotation declined by customer'
        : 'We can fulfill your request!')

  const footerNote =
    row.footerNote ||
    (status === 'Accepted'
      ? 'Your order is confirmed and queued for production scheduling.'
      : status === 'Rejected'
        ? 'You can submit a revised query anytime from Submit Query.'
        : 'If you accept, your quotation will be confirmed as an official manufacturing order.')

  const colors = Array.isArray(q.colors) ? q.colors : []

  return {
    ...row,
    displayQueryId,
    submittedOn,
    product,
    qtyLabel,
    requestedDelivery,
    expectedDelivery,
    deliveryNote,
    status,
    respondedAt,
    pricePerPiece,
    totalFormatted,
    companyHeadline,
    footerNote,
    thumbType: row.thumbType || inferThumbType(product, colors[0] || ''),
  }
}

function getStatusBadge(status) {
  switch (status) {
    case 'Accepted':
      return {
        pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
        dot: 'bg-emerald-400',
        icon: 'check',
      }
    case 'Rejected':
      return {
        pill: 'bg-rose-500/10 text-rose-300 border-rose-400/25',
        dot: 'bg-rose-400',
        icon: 'x',
      }
    case 'Response Received':
    default:
      return {
        pill: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/25',
        dot: 'bg-emerald-400',
        icon: 'check',
      }
  }
}

const Quotations = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [quotations, setQuotations] = useState(INITIAL_QUOTATIONS)
  const [expandedId, setExpandedId] = useState(INITIAL_QUOTATIONS[0].id)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [toastMsg, setToastMsg] = useState('')

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3200)
    return () => clearTimeout(timer)
  }, [toastMsg])

  const handleToggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const handleAcceptQuotation = (id) => {
    setQuotations((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              status: 'Accepted',
              query: q.query ? { ...q.query, status: 'QUOTATION_ACCEPTED' } : q.query,
              companyHeadline: 'Quotation accepted — Order confirmed!',
              footerNote: 'Your order is confirmed and queued for production scheduling.',
            }
          : q
      )
    )
    setToastMsg('Quotation accepted (frontend preview).')
  }

  const handleConfirmReject = (e) => {
    e.preventDefault()
    if (!rejectTarget) return
    const targetId = rejectTarget.id
    setQuotations((prev) =>
      prev.map((q) =>
        q.id === targetId
          ? {
              ...q,
              status: 'Rejected',
              query: q.query ? { ...q.query, status: 'QUOTATION_REJECTED' } : q.query,
              companyHeadline: rejectReason.trim()
                ? `Rejected: ${rejectReason.trim()}`
                : 'Quotation declined by customer',
              footerNote: 'You can submit a revised query anytime from Submit Query.',
            }
          : q
      )
    )
    setRejectTarget(null)
    setRejectReason('')
    setToastMsg('Quotation rejected (frontend preview).')
  }

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/data/quotations`, {
          withCredentials: true,
        })
        if (Array.isArray(res.data?.data)) {
          setQuotations(res.data.data)
          if (res.data.data.length > 0) {
            setExpandedId(res.data.data[0].id)
          } else {
            setExpandedId(null)
          }
        }
      } catch (err) {
        console.log(err)
      }
    }

    fetchQuotations()
  }, [])

  const normalizedQuotations = quotations.map(normalizeQuotation)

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
          </nav>
        </div>

        {/* Bottom Support Card */}
        <div className="mt-6">
          <div className="rounded-2xl bg-[#151518] border border-white/[0.08] p-4">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
              <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
                <rect x="2" y="13" width="4" height="6" rx="1.5" />
                <rect x="18" y="13" width="4" height="6" rx="1.5" />
              </svg>
              <span>Need help?</span>
            </div>
            <p className="text-[12px] text-zinc-400 mt-1">
              Contact our support team
            </p>
            <button
              type="button"
              onClick={() => setToastMsg('Support dialog preview (frontend only).')}
              className="mt-3.5 w-full py-2 px-3 rounded-xl bg-[#1C1C20] hover:bg-[#24242A] border border-white/[0.1] text-[12.5px] font-medium text-zinc-100 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[64px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between gap-4 bg-[#0D0D0F] relative z-20">
          <div className="flex items-center gap-3">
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

            <button
              type="button"
              onClick={() => navigate('/customer/my-queries')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161618] hover:bg-[#1E1E22] border border-white/[0.08] text-[12px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Back</span>
            </button>
          </div>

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
                    Quotation received for QRY-2025-0125.
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    Quotation received for QRY-2025-0124.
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
          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
                Quotation Response
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                Here&apos;s the company&apos;s response to your manufacturing query.
              </p>
            </div>
            <div className="text-[12px] text-zinc-500">
              {normalizedQuotations.length} {normalizedQuotations.length === 1 ? 'Quotation' : 'Quotations'} • Click any row to expand or collapse
            </div>
          </div>

          {/* Expandable Quotations List */}
          <div className="space-y-4">
            {normalizedQuotations.length === 0 ? (
              <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-12 px-6 text-center">
                <p className="text-sm font-medium text-zinc-200">No quotations received yet</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Once the company responds to your queries, quotations will appear here.
                </p>
              </div>
            ) : (
              normalizedQuotations.map((quote) => {
              const isExpanded = expandedId === quote.id
              const badge = getStatusBadge(quote.status)

              return (
                <section key={quote.id} className="space-y-3">
                  {/* Quotation Summary Header Bar (Collapsed / Expanded Toggle) */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    onClick={() => handleToggleExpand(quote.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleToggleExpand(quote.id)
                      }
                    }}
                    className={`rounded-2xl bg-[#151517] border px-4 sm:px-5 py-4 transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                      isExpanded
                        ? 'border-white/[0.14]'
                        : 'border-white/[0.07] hover:border-white/[0.13] hover:bg-[#17171A]'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0 flex-wrap md:flex-nowrap">
                      {/* Document Icon Box */}
                      <div className="w-12 h-12 rounded-xl bg-[#202024] border border-white/[0.07] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                          <path d="M14 3v5h5" />
                          <path d="M9 13h6M9 17h4" />
                        </svg>
                      </div>

                      {/* Query ID */}
                      <div className="min-w-[155px] md:pr-6 md:border-r md:border-white/[0.07]">
                        <div className="text-[11.5px] text-zinc-400">Query ID</div>
                        <div className="text-[15px] font-semibold text-white mt-0.5 font-mono">
                          {quote.displayQueryId}
                        </div>
                        <div className="text-[11.5px] text-zinc-500 mt-0.5">
                          Submitted on {quote.submittedOn}
                        </div>
                      </div>

                      {/* Product */}
                      <div className="min-w-[210px] flex-1 md:px-2 md:pr-6 md:border-r md:border-white/[0.07]">
                        <div className="text-[11.5px] text-zinc-400">Product</div>
                        <div className="text-[15px] font-semibold text-white mt-0.5">
                          {quote.product}
                        </div>
                        <div className="text-[11.5px] text-zinc-400 mt-0.5">
                          {quote.qtyLabel}
                        </div>
                      </div>

                      {/* Requested Delivery */}
                      <div className="min-w-[140px] md:pl-2">
                        <div className="text-[11.5px] text-zinc-400">Requested Delivery</div>
                        <div className="flex items-center gap-2 text-[14px] font-semibold text-white mt-1">
                          <svg className="w-4 h-4 text-zinc-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="17" rx="2" />
                            <path d="M8 2v4M16 2v4M3 10h18" />
                          </svg>
                          <span>{quote.requestedDelivery}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Status + Timestamp + Expand Indicator */}
                    <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                      <div className="lg:text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium border ${badge.pill}`}
                        >
                          {badge.icon === 'check' ? (
                            <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 13.7-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" />
                            </svg>
                          ) : (
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          )}
                          <span>{quote.status}</span>
                        </span>
                        <div className="text-[11px] text-zinc-500 mt-1.5">
                          {quote.respondedAt}
                        </div>
                      </div>

                      <svg
                        className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-zinc-200' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>

                  {/* Expanded Company Response Panel */}
                  {isExpanded && (
                    <div className="rounded-2xl bg-[#151517] border border-white/[0.08] overflow-hidden">
                      {/* Header */}
                      <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center gap-2.5">
                        <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 21h18" />
                          <path d="M5 21V7l8-4v18" />
                          <path d="M19 21V11l-6-4" />
                          <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                        </svg>
                        <h2 className="text-[14px] font-medium text-zinc-200">
                          Company Response
                        </h2>
                      </div>

                      {/* Body */}
                      <div className="px-5 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Left: Garment + Fulfillment & Expected Delivery */}
                        <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                          <GarmentThumb type={quote.thumbType} />

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {quote.status === 'Rejected' ? (
                                <span className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center text-xs shrink-0">
                                  ✕
                                </span>
                              ) : (
                                <svg className="w-5 h-5 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 13.7-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" />
                                </svg>
                              )}
                              <span className="text-[15.5px] font-semibold text-white">
                                {quote.companyHeadline}
                              </span>
                            </div>

                            <div className="text-[11.5px] text-zinc-400 mt-2">
                              Expected Delivery Date
                            </div>
                            <div className="flex items-center gap-2 text-[14.5px] font-semibold text-white mt-0.5">
                              <svg className="w-4 h-4 text-zinc-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="17" rx="2" />
                                <path d="M8 2v4M16 2v4M3 10h18" />
                              </svg>
                              <span>{quote.expectedDelivery}</span>
                            </div>
                            <div className="text-[11.5px] text-zinc-400 mt-0.5">
                              {quote.deliveryNote}
                            </div>
                          </div>
                        </div>

                        {/* Middle: Estimated Cost */}
                        <div className="lg:pl-8 lg:pr-6 lg:border-l lg:border-white/[0.07] shrink-0">
                          <div className="text-[12px] text-zinc-400">Estimated Cost</div>
                          <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-[26px] font-semibold text-white tracking-tight">
                              ₹{quote.pricePerPiece}
                            </span>
                            <span className="text-[13px] text-zinc-300">/ piece</span>
                          </div>
                          <div className="text-[12.5px] text-zinc-300 mt-0.5">
                            Total: <span className="font-medium text-white">{quote.totalFormatted}</span>
                          </div>
                        </div>

                        {/* Right: Accept / Reject Actions */}
                        <div className="flex flex-col gap-2.5 min-w-[210px] shrink-0">
                          {quote.status === 'Response Received' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleAcceptQuotation(quote.id)}
                                className="w-full py-2.5 px-5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                                <span>Accept Quotation</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectTarget(quote)}
                                className="w-full py-2.5 px-5 rounded-xl bg-[#1A1A1E] hover:bg-[#232329] border border-white/[0.12] text-zinc-200 text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                              >
                                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                  <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                                <span>Reject</span>
                              </button>
                            </>
                          ) : quote.status === 'Accepted' ? (
                            <button
                              type="button"
                              onClick={() => navigate('/customer/my-orders')}
                              className="w-full py-2.5 px-5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                            >
                              <span>✓ Accepted • View Order</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate('/customer/submit-query')}
                              className="w-full py-2.5 px-5 rounded-xl bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.1] text-zinc-200 text-[13px] font-medium transition-colors cursor-pointer"
                            >
                              Submit Revised Query →
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Footer Notice */}
                      <div className="px-5 py-3 bg-[#121214] border-t border-white/[0.06] flex items-center gap-2 text-[12px] text-zinc-400">
                        <svg className="w-4 h-4 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <circle cx="12" cy="12" r="9" />
                          <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
                        </svg>
                        <span>{quote.footerNote}</span>
                      </div>
                    </div>
                  )}
                </section>
              )
            })
            )}
          </div>
        </main>
      </div>

      {/* Reject Reason Modal (Frontend-only) */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#161618] border border-white/[0.1] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-white">
                Reject Quotation ({rejectTarget.displayQueryId})
              </h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close reject modal"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              Optionally share why you are declining this quotation so the company can revise it.
            </p>
            <form onSubmit={handleConfirmReject} className="space-y-4">
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Target unit price is ₹180/piece or delivery needed earlier..."
                className="w-full rounded-xl bg-[#101012] border border-white/[0.09] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-white/[0.25] resize-none"
              />
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 cursor-pointer"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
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

export default Quotations
