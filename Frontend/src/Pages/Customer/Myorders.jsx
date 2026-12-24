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

const STATUS_FILTER_OPTIONS = [
  { value: 'All', label: 'All Orders' },
  { value: 'ORDER_CONFIRMED', label: 'Order Confirmed' },
  { value: 'IN_PRODUCTION', label: 'In Production' },
  { value: 'QUALITY_CHECK', label: 'Quality Check' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />
          <circle cx="7" cy="7" r="1.3" fill={stroke} />
        </svg>
      )
    case 'my-orders':
    default:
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

function formatShortDate(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function formatINR(value) {
  if (value == null || value === '') return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return `₹${num.toLocaleString('en-IN')}`
}

function isValidCssColor(value) {
  if (!value || typeof value !== 'string') return false
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value.trim())
}

function mapOrderStatusLabel(status) {
  switch (status) {
    case 'ORDER_CONFIRMED':
      return 'Order Confirmed'
    case 'IN_PRODUCTION':
      return 'In Production'
    case 'QUALITY_CHECK':
      return 'Quality Check'
    case 'SHIPPED':
      return 'Shipped'
    case 'DELIVERED':
      return 'Delivered'
    case 'CANCELLED':
      return 'Cancelled'
    default:
      return status || 'Order Confirmed'
  }
}

function getStatusBadgeStyle(rawStatus) {
  switch (rawStatus) {
    case 'ORDER_CONFIRMED':
      return {
        pill: 'bg-sky-500/10 border-sky-400/25 text-sky-300',
        iconClass: 'text-sky-400',
      }
    case 'IN_PRODUCTION':
      return {
        pill: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300',
        iconClass: 'text-emerald-400',
      }
    case 'QUALITY_CHECK':
      return {
        pill: 'bg-amber-500/10 border-amber-400/25 text-amber-300',
        iconClass: 'text-amber-400',
      }
    case 'SHIPPED':
      return {
        pill: 'bg-indigo-500/10 border-indigo-400/25 text-indigo-300',
        iconClass: 'text-indigo-400',
      }
    case 'DELIVERED':
      return {
        pill: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
        iconClass: 'text-emerald-400',
      }
    case 'CANCELLED':
      return {
        pill: 'bg-rose-500/10 border-rose-400/25 text-rose-300',
        iconClass: 'text-rose-400',
      }
    default:
      return {
        pill: 'bg-zinc-500/10 border-zinc-400/25 text-zinc-300',
        iconClass: 'text-zinc-400',
      }
  }
}

function buildOrderSteps(row) {
  const status = row.status || 'ORDER_CONFIRMED'
  const confirmedDate = formatShortDate(row.createdAt)
  const shippedDate = formatShortDate(row.shippedAt)
  const deliveredDate = formatShortDate(row.deliveredAt)

  if (status === 'CANCELLED') {
    return {
      progressWidth: '0%',
      isGreenFlow: false,
      isCancelled: true,
      steps: [
        { label: 'Order Confirmed', date: confirmedDate, state: 'done-blue' },
        { label: 'Order Cancelled', date: formatShortDate(row.updatedAt), state: 'cancelled' },
        { label: 'Quality Check', date: '', state: 'pending' },
        { label: 'Shipment', date: '', state: 'pending' },
      ],
    }
  }

  if (status === 'DELIVERED') {
    return {
      progressWidth: '78%',
      isGreenFlow: true,
      isCancelled: false,
      steps: [
        { label: 'Order Confirmed', date: confirmedDate, state: 'done-green' },
        { label: 'Production Completed', date: '', state: 'done-green' },
        { label: 'Quality Checked', date: '', state: 'done-green' },
        { label: 'Delivered', date: deliveredDate, state: 'done-green' },
      ],
    }
  }

  if (status === 'SHIPPED') {
    return {
      progressWidth: '78%',
      isGreenFlow: false,
      isCancelled: false,
      steps: [
        { label: 'Order Confirmed', date: confirmedDate, state: 'done-blue' },
        { label: 'Production Completed', date: '', state: 'done-blue' },
        { label: 'Quality Checked', date: '', state: 'done-blue' },
        { label: 'Shipped', date: shippedDate, state: 'active' },
      ],
    }
  }

  if (status === 'QUALITY_CHECK') {
    return {
      progressWidth: '52%',
      isGreenFlow: false,
      isCancelled: false,
      steps: [
        { label: 'Order Confirmed', date: confirmedDate, state: 'done-blue' },
        { label: 'Production Completed', date: '', state: 'done-blue' },
        { label: 'Quality Check', date: '', state: 'active' },
        { label: 'Shipment', date: '', state: 'pending', hasChevron: true },
      ],
    }
  }

  if (status === 'IN_PRODUCTION') {
    return {
      progressWidth: '26%',
      isGreenFlow: false,
      isCancelled: false,
      steps: [
        { label: 'Order Confirmed', date: confirmedDate, state: 'done-blue' },
        {
          label: 'Production In Progress',
          date: row.productionProgress > 0 ? `${row.productionProgress}%` : '',
          state: 'active',
        },
        { label: 'Quality Check', date: '', state: 'pending' },
        { label: 'Shipment', date: '', state: 'pending', hasChevron: true },
      ],
    }
  }

  // Default / ORDER_CONFIRMED
  return {
    progressWidth: '0%',
    isGreenFlow: false,
    isCancelled: false,
    steps: [
      { label: 'Order Confirmed', date: confirmedDate, state: 'done-blue' },
      { label: 'Production In Progress', date: '', state: 'pending' },
      { label: 'Quality Check', date: '', state: 'pending' },
      { label: 'Shipment', date: '', state: 'pending', hasChevron: true },
    ],
  }
}

function getProductionSummary(row) {
  const pct = Number(row.productionProgress ?? 0)
  switch (row.status) {
    case 'ORDER_CONFIRMED':
      return `${pct}% • Order confirmed, queued for production`
    case 'IN_PRODUCTION':
      return `${pct}% Completed (Production active)`
    case 'QUALITY_CHECK':
      return `${pct || 90}% • Quality inspection in progress`
    case 'SHIPPED':
      return '100% Production completed • In transit'
    case 'DELIVERED':
      return '100% Completed & Delivered'
    case 'CANCELLED':
      return 'Order cancelled'
    default:
      return `${pct}% Completed`
  }
}

function normalizeOrder(row) {
  const productName =
    row.productName || row.query?.product?.productName || 'Custom Garment'
  const category = row.query?.product?.category || ''
  const colors = Array.isArray(row.colors) ? row.colors : []
  const sizes = Array.isArray(row.sizes) ? row.sizes : []
  const qty = Number(row.quantity)
  const quantityDisplay = Number.isFinite(qty)
    ? `${qty.toLocaleString('en-IN')} ${qty === 1 ? 'pc' : 'pcs'}`
    : '—'

  const fabricParts = []
  if (row.fabricComposition) fabricParts.push(row.fabricComposition)
  if (row.gsm != null && row.gsm !== '') fabricParts.push(`${row.gsm} GSM`)
  const fabric = fabricParts.length > 0 ? fabricParts.join(' • ') : '—'

  const rawStatus = row.status || 'ORDER_CONFIRMED'
  const statusLabel = mapOrderStatusLabel(rawStatus)
  const stepper = buildOrderSteps(row)

  let dateLabel = 'Expected Delivery'
  let dateValue = formatDate(row.expectedDeliveryDate)
  let deliverySchedule = `Target: ${formatDate(row.expectedDeliveryDate)}`

  if (rawStatus === 'DELIVERED') {
    dateLabel = 'Delivered On'
    dateValue = formatDate(row.deliveredAt || row.expectedDeliveryDate)
    deliverySchedule = `Delivered (${dateValue})`
  } else if (rawStatus === 'SHIPPED') {
    dateLabel = 'Expected Delivery'
    dateValue = formatDate(row.expectedDeliveryDate)
    deliverySchedule = row.shippedAt
      ? `Shipped ${formatDate(row.shippedAt)} • ETA ${dateValue}`
      : `In Transit • ETA ${dateValue}`
  } else if (rawStatus === 'CANCELLED') {
    dateLabel = 'Cancelled On'
    dateValue = formatDate(row.updatedAt)
    deliverySchedule = `Cancelled on ${dateValue}`
  }

  return {
    id: row.id,
    orderCode: row.orderCode || row.id,
    queryId: row.query?.queryCode || row.queryId || '—',
    productName,
    category,
    imageUrl: row.query?.product?.imageUrl || null,
    colors,
    sizes,
    quantityDisplay,
    fabric,
    rawStatus,
    statusLabel,
    dateLabel,
    dateValue,
    deliverySchedule,
    unitPrice: row.quotedUnitPrice != null ? `${formatINR(row.quotedUnitPrice)} / piece` : '—',
    totalAmount: formatINR(row.totalAmount),
    advancePaidAmount: formatINR(row.advancePaidAmount ?? row.advanceAmount),
    balanceAmount: formatINR(row.balanceAmount),
    assignedUnit: row.manufacturingUnit || 'To be assigned',
    productionProgressText: getProductionSummary(row),
    invoiceNumber: row.invoiceNumber || null,
    invoiceUrl: row.invoiceUrl || null,
    customerName: row.customer?.name || null,
    stepper,
  }
}

function GarmentThumb({ productName, category, colors, imageUrl }) {
  const [imgError, setImgError] = useState(false)

  if (imageUrl && !imgError) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 overflow-hidden shrink-0">
        <img
          src={imageUrl}
          alt={productName}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  const lower = `${productName} ${category}`.toLowerCase()
  const firstColor = isValidCssColor(colors?.[0]) ? colors[0].trim() : null

  if (lower.includes('hoodie')) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
          <path
            d="M8 5.2a4 4 0 0 1 8 0l3.2 2 1.8 6.8-2.4.7-1.1-4.3V20H6.5v-9.6L5.4 14.7 3 14l1.8-6.8 3.2-2Z"
            fill={firstColor || '#3F1D2B'}
            stroke="#18181B"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <path d="M9.5 6.5a2.5 2.5 0 0 0 5 0" stroke="#A1A1AA" strokeWidth="0.8" />
        </svg>
      </div>
    )
  }

  if (lower.includes('polo')) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
          <path
            d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8L12 7.2 8.5 4.5Z"
            fill={firstColor || '#1B253E'}
            stroke="#0E1424"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path d="M12 7.2v3" stroke="#94A3B8" strokeWidth="0.9" />
        </svg>
      </div>
    )
  }

  if (lower.includes('sweatshirt')) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
          <path
            d="M8.5 4.5 5.2 6.2 3.5 16.2l2.2.4 1.3-6.4V19.5h10v-9.3l1.3 6.4 2.2-.4-1.7-10-3.3-1.7a3.6 3.6 0 0 1-7 0Z"
            fill={firstColor || '#9CA3AF'}
            stroke="#52525B"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    )
  }

  return (
    <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
        <path
          d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
          fill={firstColor || '#FFFFFF'}
          stroke="#71717A"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function OrderStepper({ stepper }) {
  const { steps, progressWidth, isGreenFlow, isCancelled } = stepper

  return (
    <div className="w-full py-1">
      <div className="relative flex items-start justify-between gap-2">
        {/* Background track line */}
        <div className="absolute left-[11%] right-[11%] top-[10px] h-[2px] bg-white/[0.1]" />

        {/* Active / Completed track overlay */}
        {isGreenFlow ? (
          <div className="absolute left-[11%] right-[11%] top-[10px] h-[2px] bg-emerald-400" />
        ) : isCancelled ? (
          <div className="absolute left-[11%] w-[26%] top-[10px] h-[2px] bg-rose-400/70" />
        ) : progressWidth !== '0%' ? (
          <div
            className="absolute left-[11%] top-[10px] h-[2px] bg-sky-400/70 transition-all"
            style={{ width: progressWidth }}
          />
        ) : null}

        {steps.map((step) => (
          <div key={step.label} className="relative z-10 flex-1 flex flex-col items-center text-center px-1">
            {step.state === 'done-green' && (
              <div className="w-5 h-5 rounded-full bg-emerald-400 text-[#0B0B0D] flex items-center justify-center shadow-sm">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            )}

            {step.state === 'done-blue' && (
              <div className="w-5 h-5 rounded-full bg-slate-400/80 border border-sky-300/60 text-[#0B0B0D] flex items-center justify-center">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            )}

            {step.state === 'active' && (
              <div className="w-5 h-5 rounded-full bg-white ring-4 ring-sky-400/25 shadow-[0_0_12px_rgba(255,255,255,0.45)]" />
            )}

            {step.state === 'cancelled' && (
              <div className="w-5 h-5 rounded-full bg-rose-500/20 border border-rose-400 text-rose-300 flex items-center justify-center">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </div>
            )}

            {step.state === 'pending' && (
              <div className="w-5 h-5 rounded-full bg-[#1C1C20] border-[1.5px] border-zinc-500" />
            )}

            {step.hasChevron && (
              <svg className="w-3 h-3 text-zinc-400 mt-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            )}

            <div
              className={`text-[11.5px] font-medium leading-tight ${
                step.hasChevron ? 'mt-0.5' : 'mt-2'
              } ${
                step.state === 'pending'
                  ? 'text-zinc-400'
                  : step.state === 'cancelled'
                    ? 'text-rose-300'
                    : 'text-zinc-100'
              }`}
            >
              {step.label}
            </div>
            {step.date && (
              <div className="text-[11px] text-zinc-400 mt-0.5">{step.date}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const Myorders = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [toastMsg])

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/data/orders`, {
          withCredentials: true,
        })
        const fetched = Array.isArray(res.data?.data) ? res.data.data : []
        setOrders(fetched)
        setExpandedOrderId(fetched.length > 0 ? fetched[0].id : null)
      } catch (err) {
        console.error(err)
        setOrders([])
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

  const normalizedOrders = useMemo(
    () => (Array.isArray(orders) ? orders.map(normalizeOrder) : []),
    [orders]
  )

  const accountName = useMemo(() => {
    const first = normalizedOrders.find((o) => o.customerName)
    return first?.customerName || 'Customer Portal'
  }, [normalizedOrders])

  const accountInitial = accountName.trim().charAt(0).toUpperCase() || 'C'

  const stats = useMemo(() => {
    const total = normalizedOrders.length
    const inProduction = normalizedOrders.filter(
      (o) => o.rawStatus === 'IN_PRODUCTION' || o.rawStatus === 'QUALITY_CHECK'
    ).length
    const inTransit = normalizedOrders.filter((o) => o.rawStatus === 'SHIPPED').length
    const delivered = normalizedOrders.filter((o) => o.rawStatus === 'DELIVERED').length
    return { total, inProduction, inTransit, delivered }
  }, [normalizedOrders])

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return normalizedOrders
    if (statusFilter === 'IN_PRODUCTION_GROUP') {
      return normalizedOrders.filter(
        (o) => o.rawStatus === 'IN_PRODUCTION' || o.rawStatus === 'QUALITY_CHECK'
      )
    }
    return normalizedOrders.filter((o) => o.rawStatus === statusFilter)
  }, [normalizedOrders, statusFilter])

  const toggleExpand = (id) => {
    setExpandedOrderId((prev) => (prev === id ? null : id))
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
              onClick={() => navigate('/contact')}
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
        <header className="h-[64px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between lg:justify-end gap-4 bg-[#0D0D0F] relative z-20">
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
                <div className="text-xs font-semibold text-zinc-200 mb-2">Order Updates</div>
                {normalizedOrders.length === 0 ? (
                  <div className="p-2 rounded-lg bg-white/[0.03] text-xs text-zinc-400">
                    No order updates yet.
                  </div>
                ) : (
                  <div className="space-y-2 text-xs text-zinc-400">
                    {normalizedOrders.slice(0, 3).map((item) => (
                      <div key={item.id} className="p-2 rounded-lg bg-white/[0.03]">
                        Order #{item.orderCode} is currently {item.statusLabel}.
                      </div>
                    ))}
                  </div>
                )}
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
                {accountInitial}
              </span>
              <span className="text-[13px] font-medium text-zinc-200 hidden sm:inline">
                {accountName}
              </span>
              <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-11 z-30 w-44 rounded-xl bg-[#18181B] border border-white/[0.1] py-1 shadow-2xl text-xs">
                <div className="px-3.5 py-2 border-b border-white/[0.07]">
                  <div className="font-medium text-white truncate">{accountName}</div>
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
                    navigate('/login')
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
          {/* Page Header */}
          <div>
            <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
              My Orders
            </h1>
            <p className="text-[13px] text-zinc-400 mt-0.5">
              Track the progress of your confirmed orders.
            </p>
          </div>

          {/* 4 Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'All'
                  ? 'border-white/[0.14]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#1E1E22] border border-white/[0.06] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="20" r="1.2" />
                  <circle cx="17" cy="20" r="1.2" />
                  <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 8H7" />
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
                setStatusFilter((prev) =>
                  prev === 'IN_PRODUCTION_GROUP' ? 'All' : 'IN_PRODUCTION_GROUP'
                )
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'IN_PRODUCTION_GROUP' ||
                statusFilter === 'IN_PRODUCTION' ||
                statusFilter === 'QUALITY_CHECK'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#1E1E22] border border-white/[0.06] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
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

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'SHIPPED' ? 'All' : 'SHIPPED'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'SHIPPED'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#1E1E22] border border-white/[0.06] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 17V6H3v11h11ZM14 10h4l3 3v4h-7v-7Z" />
                  <circle cx="7" cy="17.5" r="1.5" />
                  <circle cx="17.5" cy="17.5" r="1.5" />
                </svg>
              </div>
              <div>
                <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                  {stats.inTransit}
                </div>
                <div className="text-[12.5px] text-zinc-400 mt-1.5">In Transit</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === 'DELIVERED' ? 'All' : 'DELIVERED'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'DELIVERED'
                  ? 'border-white/[0.22]'
                  : 'border-white/[0.07] hover:border-white/[0.12]'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#1E1E22] border border-white/[0.06] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <div>
                <div className="text-[22px] font-semibold text-white leading-none tabular-nums">
                  {stats.delivered}
                </div>
                <div className="text-[12.5px] text-zinc-400 mt-1.5">Delivered</div>
              </div>
            </button>
          </section>

          {/* Status Filter Pills (covers all Prisma OrderStatus values) */}
          {!loading && normalizedOrders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_FILTER_OPTIONS.map((opt) => {
                const isActive = statusFilter === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-zinc-100 text-[#0B0B0D] border-zinc-100'
                        : 'bg-[#151517] text-zinc-400 border-white/[0.08] hover:text-zinc-200 hover:border-white/[0.14]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          )}

          {/* Orders List (Expandable Cards) */}
          <section className="space-y-4">
            {loading ? (
              <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center text-sm text-zinc-400">
                Loading your orders...
              </div>
            ) : normalizedOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center">
                <p className="text-sm text-zinc-200 font-medium">No orders yet</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Accepted quotations with completed advance payment will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/customer/quotations')}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#222227] hover:bg-[#2A2A30] border border-white/[0.1] text-xs font-medium text-zinc-100 cursor-pointer"
                >
                  View Quotations
                </button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-12 px-6 text-center">
                <p className="text-sm text-zinc-300 font-medium">
                  No orders with status &ldquo;
                  {statusFilter === 'IN_PRODUCTION_GROUP'
                    ? 'In Production'
                    : mapOrderStatusLabel(statusFilter)}
                  &rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter('All')}
                  className="mt-3 px-4 py-1.5 rounded-lg bg-[#222227] text-xs text-zinc-200 hover:text-white cursor-pointer"
                >
                  Show All Orders
                </button>
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id
                const badge = getStatusBadgeStyle(order.rawStatus)

                return (
                  <article
                    key={order.id}
                    className={`rounded-2xl bg-[#151517] border transition-colors overflow-hidden ${
                      isExpanded
                        ? 'border-white/[0.14]'
                        : 'border-white/[0.07] hover:border-white/[0.12]'
                    }`}
                  >
                    {/* Main Order Row */}
                    <div className="p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                      {/* Left: Order Header + Product */}
                      <div className="min-w-[270px] space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h2 className="text-[15px] font-semibold text-white">
                            Order #{order.orderCode}
                          </h2>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11.5px] font-medium ${badge.pill}`}
                          >
                            {order.rawStatus === 'CANCELLED' ? (
                              <svg className={`w-3.5 h-3.5 ${badge.iconClass}`} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.7 12.3-1.4 1.4L12 13.4l-2.3 2.3-1.4-1.4L10.6 12 8.3 9.7l1.4-1.4L12 10.6l2.3-2.3 1.4 1.4L13.4 12l2.3 2.3Z" />
                              </svg>
                            ) : (
                              <svg className={`w-3.5 h-3.5 ${badge.iconClass}`} viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 13.7-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" />
                              </svg>
                            )}
                            <span>{order.statusLabel}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5">
                          <GarmentThumb
                            productName={order.productName}
                            category={order.category}
                            colors={order.colors}
                            imageUrl={order.imageUrl}
                          />
                          <div>
                            <div className="text-[14px] font-medium text-white">
                              {order.productName}
                            </div>
                            <div className="text-[12px] text-zinc-400 mt-0.5 flex items-center flex-wrap gap-1.5">
                              <span>{order.quantityDisplay}</span>
                              {order.sizes.length > 0 && (
                                <>
                                  <span>•</span>
                                  <span>{order.sizes.join(', ')}</span>
                                </>
                              )}
                              {order.colors.length > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="inline-flex items-center gap-1">
                                    {order.colors.map((c, idx) => (
                                      <span
                                        key={`${c}-${idx}`}
                                        className="inline-flex items-center gap-1"
                                      >
                                        {isValidCssColor(c) && (
                                          <span
                                            className="inline-block w-2.5 h-2.5 rounded-full border border-white/30"
                                            style={{ backgroundColor: c.trim() }}
                                            title={c}
                                          />
                                        )}
                                        <span>{c}</span>
                                      </span>
                                    ))}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Middle: 4-Step Progress Bar */}
                      <div className="flex-1 xl:px-4">
                        <OrderStepper stepper={order.stepper} />
                      </div>

                      {/* Right: Delivery Date + Action Button */}
                      <div className="xl:pl-6 xl:border-l xl:border-white/[0.07] flex flex-row sm:items-center justify-between xl:justify-end gap-5 shrink-0">
                        <div>
                          <div className="text-[11.5px] text-zinc-400">{order.dateLabel}</div>
                          <div className="flex items-center gap-2 text-[14px] font-semibold text-white mt-1 whitespace-nowrap">
                            <svg className="w-4 h-4 text-zinc-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="17" rx="2" />
                              <path d="M8 2v4M16 2v4M3 10h18" />
                            </svg>
                            <span>{order.dateValue}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleExpand(order.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.1] text-[12.5px] font-medium text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'View Details →'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Expanded Order Breakdown Panel */}
                    {isExpanded && (
                      <div className="px-5 py-4 bg-[#121214] border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 text-xs">
                        <div>
                          <div className="text-zinc-500">Linked Query</div>
                          <div className="font-medium text-zinc-200 mt-0.5 break-all">
                            {order.queryId}
                          </div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Fabric &amp; GSM</div>
                          <div className="font-medium text-zinc-200 mt-0.5">{order.fabric}</div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Total Order Value</div>
                          <div className="font-medium text-white mt-0.5">
                            {order.totalAmount}{' '}
                            <span className="text-zinc-400 font-normal">({order.unitPrice})</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Advance &amp; Balance</div>
                          <div className="font-medium text-emerald-300 mt-0.5">
                            Paid: {order.advancePaidAmount}
                          </div>
                          <div className="text-zinc-400 mt-0.5">
                            Balance: {order.balanceAmount}
                          </div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Delivery Schedule</div>
                          <div
                            className={`font-medium mt-0.5 ${
                              order.rawStatus === 'CANCELLED'
                                ? 'text-rose-300'
                                : 'text-emerald-300'
                            }`}
                          >
                            {order.deliverySchedule}
                          </div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Manufacturing Unit</div>
                          <div className="font-medium text-zinc-200 mt-0.5">{order.assignedUnit}</div>
                          <div className="text-zinc-400 mt-0.5">{order.productionProgressText}</div>
                        </div>
                      </div>
                    )}
                  </article>
                )
              })
            )}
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

export default Myorders
