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

const INITIAL_ORDERS = [
  {
    id: 'ORD-2025-0001',
    queryId: 'QRY-2025-0125',
    product: 'Cotton T-Shirt',
    specs: '5,000 pcs • White • S, M, L, XL',
    fabric: '100% Cotton • 180 GSM',
    status: 'In Production',
    dateLabel: 'Expected Delivery',
    dateValue: 'Jan 18, 2026',
    actionLabel: 'View Details →',
    actionType: 'details',
    thumbType: 'tee-white',
    unitPrice: '₹195 / piece',
    totalAmount: '₹9,75,000',
    deliverySchedule: 'On Schedule (Target: Jan 18)',
    productionProgress: '62% Completed (Knitting & Dyeing done, Stitching active)',
    assignedUnit: 'Tirupur Knitwear Unit 2',
    steps: [
      { label: 'Order Confirmed', date: 'Jan 11', state: 'done-blue' },
      { label: 'Production In Progress', date: 'Jan 12', state: 'active' },
      { label: 'Quality Check', date: '', state: 'pending' },
      { label: 'Shipment', date: '', state: 'pending', hasChevron: true },
    ],
  },
  {
    id: 'ORD-2025-0002',
    queryId: 'QRY-2025-0124',
    product: 'Polo T-Shirt',
    specs: '2,000 pcs • Black • S, M, L',
    fabric: '100% Cotton Piqué • 220 GSM',
    status: 'Delivered',
    dateLabel: 'Delivered On',
    dateValue: 'Dec 10, 2025',
    actionLabel: 'View Details →',
    actionType: 'details',
    thumbType: 'polo-navy',
    unitPrice: '₹340 / piece',
    totalAmount: '₹6,80,000',
    deliverySchedule: 'Delivered (Dec 10, 2025)',
    productionProgress: '100% Completed & Delivered',
    assignedUnit: 'Tirupur Knitwear Unit 1',
    steps: [
      { label: 'Order Confirmed', date: 'Dec 5', state: 'done-green' },
      { label: 'Production Completed', date: 'Dec 8', state: 'done-green' },
      { label: 'Shipped', date: 'Dec 9', state: 'done-green' },
      { label: 'Delivered', date: 'Dec 10', state: 'done-green' },
    ],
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

function GarmentThumb({ type }) {
  if (type === 'tee-white') {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
          <path
            d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
            fill="#FFFFFF"
            stroke="#A1A1AA"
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
          d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8L12 7.2 8.5 4.5Z"
          fill="#1B253E"
          stroke="#0E1424"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <path d="M12 7.2v3" stroke="#3B4D78" strokeWidth="0.9" />
      </svg>
    </div>
  )
}

function OrderStepper({ steps }) {
  const isGreenFlow = steps.every((s) => s.state === 'done-green')

  return (
    <div className="w-full py-1">
      <div className="relative flex items-start justify-between gap-2">
        {/* Background track line */}
        <div className="absolute left-[11%] right-[11%] top-[10px] h-[2px] bg-white/[0.1]" />

        {/* Active / Completed track overlay */}
        {isGreenFlow ? (
          <div className="absolute left-[11%] right-[11%] top-[10px] h-[2px] bg-emerald-400" />
        ) : (
          <div className="absolute left-[11%] w-[26%] top-[10px] h-[2px] bg-sky-400/70" />
        )}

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
                step.state === 'pending' ? 'text-zinc-400' : 'text-zinc-100'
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
  const [orders] = useState(INITIAL_ORDERS)
  const [statusFilter, setStatusFilter] = useState('All')
  const [expandedOrderId, setExpandedOrderId] = useState('ORD-2025-0001')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3000)
    return () => clearTimeout(timer)
  }, [toastMsg])

  const stats = useMemo(() => {
    const total = orders.length
    const inProduction = orders.filter((o) => o.status === 'In Production').length
    const inTransit = orders.filter((o) => o.status === 'In Transit').length
    const delivered = orders.filter((o) => o.status === 'Delivered').length
    return { total, inProduction, inTransit, delivered }
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders
    return orders.filter((o) => o.status === statusFilter)
  }, [orders, statusFilter])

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
                <div className="text-xs font-semibold text-zinc-200 mb-2">Notifications</div>
                <div className="space-y-2 text-xs text-zinc-400">
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    Order #ORD-2025-0001 moved to Production In Progress.
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    Order #ORD-2025-0002 delivered on Dec 10, 2025.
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
                setStatusFilter((prev) => (prev === 'In Production' ? 'All' : 'In Production'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'In Production'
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
                setStatusFilter((prev) => (prev === 'In Transit' ? 'All' : 'In Transit'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'In Transit'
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
                setStatusFilter((prev) => (prev === 'Delivered' ? 'All' : 'Delivered'))
              }
              className={`text-left rounded-2xl bg-[#151517] border px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer ${
                statusFilter === 'Delivered'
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

          {/* Orders List (Expandable Cards) */}
          <section className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-12 px-6 text-center">
                <p className="text-sm text-zinc-300 font-medium">
                  No orders with status &ldquo;{statusFilter}&rdquo;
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
                            Order #{order.id}
                          </h2>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11.5px] font-medium text-emerald-300">
                            <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 13.7-3.4-3.4 1.4-1.4 2 2 4.6-4.6 1.4 1.4-6 6Z" />
                            </svg>
                            <span>{order.status}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5">
                          <GarmentThumb type={order.thumbType} />
                          <div>
                            <div className="text-[14px] font-medium text-white">
                              {order.product}
                            </div>
                            <div className="text-[12px] text-zinc-400 mt-0.5">
                              {order.specs}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Middle: 4-Step Progress Bar */}
                      <div className="flex-1 xl:px-4">
                        <OrderStepper steps={order.steps} />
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
                          <span>{isExpanded ? 'Hide Details' : order.actionLabel}</span>
                        </button>
                      </div>
                    </div>

                    {/* Expanded Order Breakdown Panel */}
                    {isExpanded && (
                      <div className="px-5 py-4 bg-[#121214] border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-xs">
                        <div>
                          <div className="text-zinc-500">Linked Query</div>
                          <div className="font-medium text-zinc-200 mt-0.5">{order.queryId}</div>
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
                          <div className="text-zinc-500">Delivery Schedule</div>
                          <div className="font-medium text-emerald-300 mt-0.5">{order.deliverySchedule}</div>
                        </div>
                        <div>
                          <div className="text-zinc-500">Manufacturing Unit</div>
                          <div className="font-medium text-zinc-200 mt-0.5">{order.assignedUnit}</div>
                          <div className="text-zinc-400 mt-0.5">{order.productionProgress}</div>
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
