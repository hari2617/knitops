import axios from 'axios'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { performLogout, useCurrentUser } from '../../utils/authSession'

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
]

const ORDER_STATUS_OPTIONS = [
  { value: 'ORDER_CONFIRMED', label: 'Confirmed' },
  { value: 'IN_PRODUCTION', label: 'In Production' },
  { value: 'QUALITY_CHECK', label: 'Quality Check' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

function formatINR(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '₹0'
  return `₹${num.toLocaleString('en-IN')}`
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const str = String(dateStr).trim()
  const d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(`${str}T00:00:00`) : new Date(str)
  if (Number.isNaN(d.getTime())) return str
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function normalizeCompanyOrder(row) {
  const sizes = Array.isArray(row.sizes) ? row.sizes : []
  const quotationCode =
    row.query?.queryCode ||
    (row.quotationId ? `QTN-${String(row.quotationId).slice(0, 8).toUpperCase()}` : '—')

  return {
    id: row.id,
    orderCode: row.orderCode || row.id,
    quotationCode,
    productName: row.productName || row.query?.product?.productName || 'Custom Garment',
    quantity: Number(row.quantity) || 0,
    fabricComposition: row.fabricComposition || '—',
    sizes,
    customerName: row.customer?.name || 'Customer',
    customerPhone: row.customer?.phoneNumber || '—',
    advancePaidAmount: Number(row.advancePaidAmount ?? row.advanceAmount ?? 0),
    balanceAmount: Number(row.balanceAmount ?? 0),
    expectedDeliveryDate: row.expectedDeliveryDate || '',
    status: row.status || 'DELIVERED',
    companyRemarks:
      row.quotation?.companyRemarks ||
      'Confirmed customer manufacturing order.',
    paymentDate: formatDate(row.createdAt),
    transactionId: row.invoiceNumber || `ORD-${String(row.id).slice(0, 8).toUpperCase()}`,
    invoiceNumber: row.invoiceNumber || row.orderCode || '',
    acceptedOrder: row.acceptedOrder || null,
  }
}

function getStatusBadge(status) {
  switch (status) {
    case 'ORDER_CONFIRMED':
      return {
        label: 'Confirmed',
        classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      }
    case 'IN_PRODUCTION':
      return {
        label: 'In Production',
        classes: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      }
    case 'QUALITY_CHECK':
      return {
        label: 'Quality Check',
        classes: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
      }
    case 'SHIPPED':
      return {
        label: 'Shipped',
        classes: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
      }
    case 'DELIVERED':
      return {
        label: 'Delivered',
        classes: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
      }
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        classes: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
      }
    default:
      return {
        label: status || 'Confirmed',
        classes: 'bg-zinc-600/20 text-zinc-300 border-zinc-500/30',
      }
  }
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="m9.5 14.5 1.8 1.8 3.5-3.8" />
        </svg>
      )
    case 'customer-queries':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H9l-4.5 3.5V5.5Z" />
          <path d="M8.5 8.5h7M8.5 12h4.5" />
        </svg>
      )
    case 'orders':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <rect x="4" y="5" width="16" height="15" rx="2" fill={active ? '#FFFFFF' : 'none'} stroke={stroke} strokeWidth="1.7" />
          <path d="M8 3v4M16 3v4M4 10h16" stroke={active ? '#232327' : stroke} strokeWidth="1.7" strokeLinecap="round" />
          <path d="m9.5 15 1.8 1.8 3.4-3.6" stroke={active ? '#232327' : stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
        <linearGradient id="coOrdFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coOrdFabricFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coOrdFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coOrdFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coOrdFabricFold)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coOrdFabricFade)" />
    </svg>
  )
}

const CompanyOrders = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')
  const { displayName, firstInitial } = useCurrentUser('Company', 'C')

  const searchInputRef = useRef(null)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/company/orders/getall`,
          { withCredentials: true }
        )
        const rows = Array.isArray(res.data?.data) ? res.data.data : []
        const normalized = rows.map(normalizeCompanyOrder)
        setOrders(normalized)
        if (normalized.length > 0) {
          setExpandedOrderId(normalized[0].id)
        }
      } catch (err) {
        console.error(err)
        if (err.response?.status === 401) {
          navigate('/login')
        } else {
          setToastMsg(err.response?.data?.message || 'Unable to load orders.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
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

  const stats = useMemo(() => {
    const total = orders.length
    const delivered = orders.filter((o) => o.status === 'DELIVERED').length
    const inProduction = orders.filter(
      (o) =>
        o.status === 'ORDER_CONFIRMED' ||
        o.status === 'IN_PRODUCTION' ||
        o.status === 'QUALITY_CHECK' ||
        o.status === 'SHIPPED'
    ).length
    return { total, delivered, inProduction }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((o) => {
      let statusMatch = true
      if (statusFilter === 'DELIVERED') {
        statusMatch = o.status === 'DELIVERED'
      } else if (statusFilter === 'IN_PRODUCTION') {
        statusMatch =
          o.status === 'ORDER_CONFIRMED' ||
          o.status === 'IN_PRODUCTION' ||
          o.status === 'QUALITY_CHECK' ||
          o.status === 'SHIPPED'
      }

      const queryMatch =
        !q ||
        o.orderCode.toLowerCase().includes(q) ||
        o.quotationCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q) ||
        o.transactionId.toLowerCase().includes(q)

      return statusMatch && queryMatch
    })
  }, [orders, statusFilter, searchQuery])

  const toggleExpand = (id) => {
    setExpandedOrderId((prev) => (prev === id ? null : id))
  }

  const handleStatusChange = async (orderId, nextStatus) => {
    if (updatingOrderId) return
    setUpdatingOrderId(orderId)
    try {
      const res = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/company/orders/update-status/${orderId}`,
        { status: nextStatus },
        { withCredentials: true }
      )
      const updatedRaw = res.data?.data
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o
          return updatedRaw
            ? normalizeCompanyOrder({ ...o, ...updatedRaw })
            : { ...o, status: nextStatus }
        })
      )
      setToastMsg(
        res.data?.message ||
          `Order status updated to "${getStatusBadge(nextStatus).label}".`
      )
    } catch (err) {
      console.error(err)
      if (err.response?.status === 401) {
        navigate('/login')
        return
      }
      setToastMsg(err.response?.data?.message || 'Unable to update order status.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleDownloadInvoice = (order, e) => {
    e.stopPropagation()
    const total = Number(order.advancePaidAmount || 0) + Number(order.balanceAmount || 0)
    const invoiceHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Advance Invoice - ${order.invoiceNumber}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #111827; max-width: 720px; margin: auto; }
    h1 { margin: 0 0 4px; font-size: 22px; }
    .muted { color: #6b7280; font-size: 13px; }
    .box { border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
    td { padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
    .right { text-align: right; font-weight: 600; }
  </style>
</head>
<body>
  <h1>KnitOps — Advance Payment Invoice</h1>
  <div class="muted">Invoice #${order.invoiceNumber} • Order #${order.orderCode} • Quotation ${order.quotationCode}</div>
  <div class="box">
    <div><strong>Customer:</strong> ${order.customerName}</div>
    <div><strong>Contact:</strong> ${order.customerPhone}</div>
    <div><strong>Expected Delivery:</strong> ${formatDate(order.expectedDeliveryDate)}</div>
  </div>
  <div class="box">
    <table>
      <tr><td>Product</td><td class="right">${order.productName} (${order.quantity.toLocaleString('en-IN')} pcs)</td></tr>
      <tr><td>Fabric & Sizes</td><td class="right">${order.fabricComposition} • ${order.sizes.join(', ')}</td></tr>
      <tr><td>Total Order Value</td><td class="right">${formatINR(total)}</td></tr>
      <tr><td>Advance Paid (${order.paymentDate} • ${order.transactionId})</td><td class="right">${formatINR(order.advancePaidAmount)}</td></tr>
      <tr><td>Remaining Balance</td><td class="right">${formatINR(order.balanceAmount)}</td></tr>
    </table>
  </div>
</body>
</html>`

    const blob = new Blob([invoiceHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${order.invoiceNumber || order.orderCode}-advance-invoice.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    setToastMsg(`Downloaded advance invoice for ${order.orderCode}.`)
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
                onClick={() => performLogout(navigate)}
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
                placeholder="Search orders..."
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
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#242428] border border-white/[0.1] flex items-center justify-center text-xs font-semibold text-zinc-200">
                {firstInitial}
              </span>
              <span className="text-[13px] font-medium text-zinc-200 hidden sm:inline">
                {displayName}
              </span>
              <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-11 z-30 w-44 rounded-xl bg-[#18181B] border border-white/[0.1] py-1 shadow-2xl text-xs">
                <div className="px-3.5 py-2 border-b border-white/[0.07]">
                  <div className="font-medium text-white truncate">{displayName}</div>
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
                    performLogout(navigate)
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
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Page Header */}
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8h12l1 12H5L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
            </div>
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                Orders
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                View your confirmed orders and download advance payment invoices
              </p>
            </div>
          </div>

          {/* 3 KPI Summary Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'border-white/[0.16]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-indigo-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="6" y="4" width="12" height="16" rx="2" />
                  <path d="M9 4V3h6v1M9 10h6M9 14h4" />
                </svg>
              </div>
              <div>
                <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                  {stats.total}
                </div>
                <div className="text-[12.5px] text-zinc-400 mt-1.5">Total Orders</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'DELIVERED' ? 'ALL' : 'DELIVERED'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'DELIVERED'
                  ? 'border-white/[0.2]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div>
                <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                  {stats.delivered}
                </div>
                <div className="text-[12.5px] text-zinc-400 mt-1.5">Delivered</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === 'IN_PRODUCTION' ? 'ALL' : 'IN_PRODUCTION'
                )
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'IN_PRODUCTION'
                  ? 'border-white/[0.2]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7.5V12l3 2" />
                </svg>
              </div>
              <div>
                <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                  {stats.inProduction}
                </div>
                <div className="text-[12.5px] text-zinc-400 mt-1.5">In Production</div>
              </div>
            </button>
          </section>

          {/* Expandable Orders Table Card */}
          <section className="rounded-2xl bg-[#151517] border border-white/[0.08] overflow-x-auto">
            <div className="lg:min-w-[980px]">
              {/* Table Column Header */}
              <div className="hidden lg:grid lg:grid-cols-[minmax(190px,2.2fr)_minmax(180px,2.1fr)_minmax(155px,1.7fr)_minmax(135px,1.4fr)_minmax(115px,1.1fr)_minmax(160px,1.5fr)] gap-4 px-5 py-3.5 bg-[#121214] border-b border-white/[0.06] text-[12px] font-medium text-zinc-400">
                <div>Order Details</div>
                <div className="pl-4">Customer</div>
                <div className="pl-4">Advance Paid / Remaining</div>
                <div className="pl-4">Delivery Date</div>
                <div className="pl-2">Status</div>
                <div className="text-right">Action</div>
              </div>

              {loading ? (
                <div className="py-14 px-6 text-center text-sm text-zinc-400">
                  Loading orders...
                </div>
              ) : filteredOrders.length === 0 ? (
              <div className="py-14 px-6 text-center">
                <p className="text-sm text-zinc-300 font-medium">No matching orders found</p>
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
              <div className="divide-y divide-white/[0.06]">
                {filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id
                  const badge = getStatusBadge(order.status)

                  return (
                    <div key={order.id} className="transition-colors">
                      {/* Collapsed / Header Row */}
                      <div
                        onClick={() => toggleExpand(order.id)}
                        className="px-5 py-4 grid grid-cols-1 lg:grid-cols-[minmax(190px,2.2fr)_minmax(180px,2.1fr)_minmax(155px,1.7fr)_minmax(135px,1.4fr)_minmax(115px,1.1fr)_minmax(160px,1.5fr)] gap-4 items-center hover:bg-white/[0.02] cursor-pointer"
                      >
                        {/* Order Details */}
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="mt-1 text-zinc-400 shrink-0">
                            <svg
                              className={`w-4 h-4 transition-transform ${
                                isExpanded ? 'rotate-180' : ''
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
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-semibold text-white">
                              {order.orderCode}
                            </div>
                            <div className="text-[12px] text-zinc-400 mt-0.5">
                              Quotation: {order.quotationCode}
                            </div>
                            {isExpanded && (
                              <div className="text-[12px] text-zinc-300 mt-0.5">
                                {order.productName} •{' '}
                                {Number(order.quantity).toLocaleString('en-IN')} pcs
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Customer */}
                        <div className="lg:border-l lg:border-white/[0.06] lg:pl-4 flex items-start gap-2.5 min-w-0">
                          <svg className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                            <path d="M9 9v.01M9 12v.01M9 15v.01" />
                          </svg>
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-zinc-100 truncate">
                              {order.customerName}
                            </div>
                            <div className="text-[12px] text-zinc-400 mt-0.5">
                              Contact: {order.customerPhone}
                            </div>
                          </div>
                        </div>

                        {/* Advance Paid & Remaining */}
                        <div className="lg:border-l lg:border-white/[0.06] lg:pl-4 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-semibold text-white tabular-nums">
                              {formatINR(order.advancePaidAmount)}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10.5px] font-semibold">
                              Paid
                            </span>
                          </div>
                          <div className="text-[12px] text-zinc-400 mt-0.5 tabular-nums">
                            {formatINR(order.balanceAmount)}{' '}
                            <span className="text-zinc-500">Remaining</span>
                          </div>
                        </div>

                        {/* Delivery Date */}
                        <div className="lg:border-l lg:border-white/[0.06] lg:pl-4 flex items-start gap-2 min-w-0">
                          <svg className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="4" width="18" height="17" rx="2" />
                            <path d="M8 2v4M16 2v4M3 10h18" />
                          </svg>
                          <div>
                            <div className="text-[13.5px] font-medium text-zinc-100">
                              {formatDate(order.expectedDeliveryDate)}
                            </div>
                            <div className="text-[11.5px] text-zinc-500 mt-0.5">
                              Delivery Date
                            </div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="lg:pl-2">
                          <span
                            className={`inline-block px-3 py-1 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        {/* Download Invoice */}
                        <div className="flex lg:justify-end">
                          <button
                            type="button"
                            onClick={(e) => handleDownloadInvoice(order, e)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202025] hover:bg-[#2A2A31] border border-white/[0.1] text-[12px] font-medium text-zinc-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 3v12" />
                              <path d="m7 11 5 5 5-5" />
                              <path d="M5 20h14" />
                            </svg>
                            <span>Download Invoice</span>
                          </button>
                        </div>
                      </div>

                      {/* Expanded Order Detail Panel */}
                      {isExpanded && (
                        <div className="px-5 pb-5 pt-1">
                          <div className="rounded-xl bg-[#111114] border border-white/[0.07] p-4 grid grid-cols-1 md:grid-cols-12 gap-5 text-[12.5px]">
                            {/* Order Summary */}
                            <div className="md:col-span-4 space-y-2.5">
                              <div className="text-[13.5px] font-semibold text-white">
                                Order Summary
                              </div>
                              <div className="space-y-1.5">
                                <div className="flex justify-between gap-4">
                                  <span className="text-zinc-400">Product</span>
                                  <span className="text-zinc-100 font-medium">
                                    {order.productName}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-zinc-400">Quantity</span>
                                  <span className="text-zinc-100 font-medium">
                                    {Number(order.quantity).toLocaleString('en-IN')} pcs
                                  </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-zinc-400">Fabric</span>
                                  <span className="text-zinc-100 font-medium">
                                    {order.fabricComposition}
                                  </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-zinc-400">Sizes</span>
                                  <span className="text-zinc-100 font-medium">
                                    {order.sizes.join(', ')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Company Remarks */}
                            <div className="md:col-span-4 md:border-l md:border-white/[0.07] md:pl-5 space-y-2.5">
                              <div className="text-[13.5px] font-semibold text-white">
                                Company Remarks
                              </div>
                              <p className="text-zinc-300 leading-relaxed">
                                {order.companyRemarks}
                              </p>

                              <div className="pt-1 flex flex-wrap items-center gap-2">
                                <span className="text-[11.5px] text-zinc-400">
                                  Update Status:
                                </span>
                                <select
                                  value={order.status}
                                  disabled={updatingOrderId === order.id}
                                  onChange={(e) =>
                                    handleStatusChange(order.id, e.target.value)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                  className="rounded-lg bg-[#1A1A1F] border border-white/[0.1] px-2.5 py-1 text-[11.5px] text-zinc-100 outline-none cursor-pointer disabled:opacity-60"
                                >
                                  {ORDER_STATUS_OPTIONS.map((opt) => (
                                    <option
                                      key={opt.value}
                                      value={opt.value}
                                      className="bg-[#18181B] text-zinc-100"
                                    >
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>

                                {order.acceptedOrder ? (
                                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-[10.5px] text-indigo-300">
                                    Accepted Orders: {order.acceptedOrder.remainingQuantity}/
                                    {order.acceptedOrder.totalQuantity} pcs left
                                  </span>
                                ) : (
                                  order.status === 'ORDER_CONFIRMED' && (
                                    <button
                                      type="button"
                                      disabled={updatingOrderId === order.id}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handleStatusChange(order.id, 'ORDER_CONFIRMED')
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-[11px] font-medium text-emerald-300 cursor-pointer"
                                    >
                                      Add to Accepted Orders
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Advance Payment Details */}
                            <div className="md:col-span-4 md:border-l md:border-white/[0.07] md:pl-5 space-y-2.5">
                              <div className="text-[13.5px] font-semibold text-white">
                                Advance Payment Details
                              </div>
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-zinc-400 w-28 shrink-0">
                                    Payment Date
                                  </span>
                                  <span className="text-zinc-100">
                                    : {order.paymentDate}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-zinc-400 w-28 shrink-0">
                                    Transaction ID
                                  </span>
                                  <span className="text-zinc-100">
                                    : {order.transactionId}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-zinc-400 w-28 shrink-0">Amount</span>
                                  <span className="text-white font-semibold">
                                    : {formatINR(order.advancePaidAmount)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            </div>
          </section>
        </main>
      </div>

      {/* Subtle Frontend Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#1E1E22] border border-white/[0.12] px-4 py-2.5 text-xs text-zinc-200 shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  )
}

export default CompanyOrders
