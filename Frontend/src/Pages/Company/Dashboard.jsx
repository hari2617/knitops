import axios from 'axios'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getDisplayInitial, getDisplayName, performLogout } from '../../utils/authSession'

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

const GLOBAL_PERIOD_MONTHS = {
  'Last 3 Months': 3,
  'Last 6 Months': 6,
  'Last 12 Months': 12,
}

const CHART_PERIOD_MONTHS = {
  '3 Months': 3,
  '6 Months': 6,
  '12 Months': 12,
}

function getMonthKey(dateInput) {
  if (!dateInput) return null
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return null
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function getMonthRangeBuckets(monthCount, nowDate) {
  const buckets = []
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const d = new Date(nowDate.getFullYear(), nowDate.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      orders: 0,
      delivered: 0,
    })
  }
  return buckets
}

function formatDateTime(dateInput) {
  if (!dateInput) return '—'
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return '—'
  const datePart = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return `${datePart} • ${timePart}`
}

function formatShortDate(dateInput) {
  if (!dateInput) return '—'
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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

function KpiIcon({ id }) {
  switch (id) {
    case 'total-queries':
      return (
        <svg className="w-[22px] h-[22px] text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      )
    case 'total-orders':
      return (
        <svg className="w-[22px] h-[22px] text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="20" r="1.2" />
          <circle cx="17" cy="20" r="1.2" />
          <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 8H7" />
        </svg>
      )
    case 'pending-response':
      return (
        <svg className="w-[22px] h-[22px] text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      )
    case 'pending-delivery':
    default:
      return (
        <svg className="w-[22px] h-[22px] text-zinc-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 17V6H3v11h11ZM14 10h4l3 3v4h-7v-7Z" />
          <circle cx="7" cy="17.5" r="1.5" />
          <circle cx="17.5" cy="17.5" r="1.5" />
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
        <linearGradient id="coFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coFabricFold1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coFabricFold1)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coFabricFade)" />
    </svg>
  )
}

function Sparkline({ points, id }) {
  const width = 68
  const height = 28
  const max = Math.max(...points)
  const min = Math.min(...points)
  const range = max - min || 1

  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * (width - 4) + 2
    const y = height - ((val - min) / range) * (height - 8) - 4
    return { x, y }
  })

  const pathD = coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[idx - 1]
    const cx = (prev.x + pt.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`
  }, '')

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={`co-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A1A1AA" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#co-spark-${id})`} />
      <path d={pathD} fill="none" stroke="#C4C4CA" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function OrderDeliveryChart({ series }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const svgWidth = 600
  const svgHeight = 225
  const padLeft = 34
  const padRight = 18
  const padTop = 14
  const padBottom = 30
  const plotW = svgWidth - padLeft - padRight
  const plotH = svgHeight - padTop - padBottom
  const yTicks = [20, 15, 10, 5, 0]

  const getX = (idx) => {
    if (series.length === 1) return padLeft + plotW / 2
    return padLeft + (idx / (series.length - 1)) * plotW
  }
  const getY = (val) => padTop + (1 - val / 20) * plotH

  const ordersPts = series.map((d, i) => ({
    x: getX(i),
    y: getY(d.orders),
    val: d.orders,
    month: d.month,
  }))
  const deliveredPts = series.map((d, i) => ({
    x: getX(i),
    y: getY(d.delivered),
    val: d.delivered,
    month: d.month,
  }))

  const ordersLine = ordersPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const deliveredLine = deliveredPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  const baselineY = padTop + plotH
  const ordersArea = `${ordersLine} L ${ordersPts[ordersPts.length - 1].x} ${baselineY} L ${ordersPts[0].x} ${baselineY} Z`
  const deliveredArea = `${deliveredLine} L ${deliveredPts[deliveredPts.length - 1].x} ${baselineY} L ${deliveredPts[0].x} ${baselineY} Z`

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-[220px] select-none overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="coOrdersAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4E4E7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#E4E4E7" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="coDeliveredAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#71717A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#71717A" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = getY(tick)
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={svgWidth - padRight}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 12}
                y={y + 4}
                textAnchor="end"
                fill="#8E8E95"
                fontSize="11"
                fontFamily="inherit"
              >
                {tick}
              </text>
            </g>
          )
        })}

        <path d={ordersArea} fill="url(#coOrdersAreaGrad)" />
        <path d={deliveredArea} fill="url(#coDeliveredAreaGrad)" />

        {hoveredIdx !== null && ordersPts[hoveredIdx] && (
          <line
            x1={ordersPts[hoveredIdx].x}
            y1={padTop}
            x2={ordersPts[hoveredIdx].x}
            y2={baselineY}
            stroke="rgba(255,255,255,0.16)"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        <path d={deliveredLine} fill="none" stroke="#8C8C94" strokeWidth="1.9" strokeLinejoin="round" />
        <path d={ordersLine} fill="none" stroke="#E4E4E7" strokeWidth="2.1" strokeLinejoin="round" />

        {series.map((d, i) => {
          const op = ordersPts[i]
          const dp = deliveredPts[i]
          const isHovered = hoveredIdx === i
          const colW = plotW / Math.max(series.length - 1, 1)
          return (
            <g key={d.month}>
              <circle
                cx={dp.x}
                cy={dp.y}
                r={isHovered ? 4.5 : 3.4}
                fill="#9A9AA1"
                stroke="#151517"
                strokeWidth="1.2"
              />
              <circle
                cx={op.x}
                cy={op.y}
                r={isHovered ? 4.8 : 3.6}
                fill="#F4F4F5"
                stroke="#151517"
                strokeWidth="1.2"
              />
              <text
                x={op.x}
                y={svgHeight - 6}
                textAnchor="middle"
                fill={isHovered ? '#FFFFFF' : '#8E8E95'}
                fontSize="11"
                fontFamily="inherit"
              >
                {d.month}
              </text>
              <rect
                x={op.x - colW / 2}
                y={padTop}
                width={colW}
                height={plotH + 22}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
              />
            </g>
          )
        })}
      </svg>

      {hoveredIdx !== null && series[hoveredIdx] && ordersPts[hoveredIdx] && (
        <div
          className="pointer-events-none absolute top-2 rounded-lg border border-white/10 bg-[#1C1C20]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-sm"
          style={{
            left: `calc(${(ordersPts[hoveredIdx].x / svgWidth) * 100}%)`,
            transform: hoveredIdx >= series.length - 2 ? 'translateX(-88%)' : 'translateX(-50%)',
          }}
        >
          <div className="font-medium text-zinc-200 mb-1">{series[hoveredIdx].month}</div>
          <div className="flex items-center justify-between gap-4 text-zinc-300">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-zinc-200" />
              Orders
            </span>
            <span className="font-semibold text-white">{series[hoveredIdx].orders}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-zinc-400 mt-0.5">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-zinc-500" />
              Delivered
            </span>
            <span className="font-semibold text-zinc-200">{series[hoveredIdx].delivered}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function OrderStatusDonut({ segments }) {
  const [hoveredSegment, setHoveredSegment] = useState(null)
  const total = segments.reduce((sum, s) => sum + s.count, 0)
  const radius = 48
  const strokeWidth = 17
  const circumference = 2 * Math.PI * radius
  const gap = 3.5

  const arcs = segments.reduce((acc, seg, idx) => {
    const sliceLen = (seg.count / total) * circumference
    const dashLen = Math.max(sliceLen - gap, 0)
    const offset = idx === 0 ? 0 : acc[idx - 1].nextOffset
    acc.push({ ...seg, dashLen, offset, nextOffset: offset - sliceLen })
    return acc
  }, [])

  const activeItem = hoveredSegment !== null ? segments[hoveredSegment] : null

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-5 flex-1 py-2">
      <div className="relative w-[134px] h-[134px] shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
          {arcs.map((arc, idx) => (
            <circle
              key={arc.label}
              cx="65"
              cy="65"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={hoveredSegment === idx ? strokeWidth + 2.5 : strokeWidth}
              strokeDasharray={`${arc.dashLen} ${circumference}`}
              strokeDashoffset={arc.offset}
              className="transition-all duration-200 cursor-pointer"
              onMouseEnter={() => setHoveredSegment(idx)}
              onMouseLeave={() => setHoveredSegment(null)}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[22px] font-semibold text-white leading-none">
            {activeItem ? activeItem.count : total}
          </span>
          <span className="text-[11px] text-zinc-400 mt-1 max-w-[74px] leading-tight">
            {activeItem ? activeItem.label : 'Total Orders'}
          </span>
        </div>
      </div>

      <div className="w-full space-y-3">
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            className={`flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
              hoveredSegment === idx ? 'text-white' : 'text-zinc-300'
            }`}
            onMouseEnter={() => setHoveredSegment(idx)}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <span className="flex items-center gap-2.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: seg.dotColor }}
              />
              <span className="text-zinc-300">{seg.label}</span>
            </span>
            <span className="font-medium text-zinc-200 tabular-nums">{seg.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const CompanyDashboard = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [globalPeriod, setGlobalPeriod] = useState('Last 6 Months')
  const [globalPeriodOpen, setGlobalPeriodOpen] = useState(false)
  const [chartPeriod, setChartPeriod] = useState('6 Months')
  const [chartPeriodOpen, setChartPeriodOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [loading, setLoading] = useState(true)
  const [referenceNow, setReferenceNow] = useState(() => new Date())
  const [dashboardData, setDashboardData] = useState({
    user: null,
    queries: [],
    orders: [],
    contracts: [],
  })

  const searchInputRef = useRef(null)

  useEffect(() => {
    let active = true
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/company/dashboard`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!active) return
        const payload = res.data?.data || {}
        setReferenceNow(new Date())
        setDashboardData({
          user: payload.user || null,
          queries: Array.isArray(payload.queries) ? payload.queries : [],
          orders: Array.isArray(payload.orders) ? payload.orders : [],
          contracts: Array.isArray(payload.contracts) ? payload.contracts : [],
        })
      })
      .catch((err) => {
        if (!active) return
        const status = err.response?.status
        if (status === 401) {
          navigate('/login')
        } else if (status === 403) {
          navigate('/customer/dashboard')
        } else {
          setToastMsg(err.response?.data?.message || 'Unable to load dashboard data.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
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

  const displayName = getDisplayName(dashboardData.user, 'Company')
  const firstInitial = getDisplayInitial(dashboardData.user, 'C')

  const kpis = useMemo(() => {
    const months = GLOBAL_PERIOD_MONTHS[globalPeriod] || 6
    const now = referenceNow
    const currentStart = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
    const buckets = getMonthRangeBuckets(months, now)
    const bucketIdxByKey = Object.fromEntries(buckets.map((b, i) => [b.key, i]))

    const countSeries = (items, getDate) => {
      let count = 0
      const points = new Array(months).fill(0)
      items.forEach((item) => {
        const raw = getDate(item)
        if (!raw) return
        const d = new Date(raw)
        if (Number.isNaN(d.getTime())) return
        if (d >= currentStart && d <= now) {
          count += 1
          const idx = bucketIdxByKey[getMonthKey(d)]
          if (idx !== undefined) points[idx] += 1
        }
      })
      return { count, points }
    }

    const queryStats = countSeries(dashboardData.queries, (q) => q.submittedAt)
    const orderStats = countSeries(dashboardData.orders, (o) => o.createdAt)
    const pendingQueries = dashboardData.queries.filter(
      (q) => q.status === 'QUERY_SENT' || q.status === 'UNDER_REVIEW'
    )
    const pendingQueryStats = countSeries(pendingQueries, (q) => q.submittedAt)
    const pendingDeliveryOrders = dashboardData.orders.filter(
      (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
    )
    const pendingDeliveryStats = countSeries(pendingDeliveryOrders, (o) => o.createdAt)

    return [
      {
        id: 'total-queries',
        label: 'Total Queries',
        value: queryStats.count,
        points: queryStats.points,
        path: '/company/customer-queries',
      },
      {
        id: 'total-orders',
        label: 'Total Orders',
        value: orderStats.count,
        points: orderStats.points,
        path: '/company/orders',
      },
      {
        id: 'pending-response',
        label: 'Pending Response',
        value: pendingQueries.length,
        points: pendingQueryStats.points,
        path: '/company/customer-queries',
      },
      {
        id: 'pending-delivery',
        label: 'Pending Delivery',
        value: pendingDeliveryOrders.length,
        points: pendingDeliveryStats.points,
        path: '/company/orders',
      },
    ]
  }, [dashboardData.queries, dashboardData.orders, globalPeriod, referenceNow])

  const trendData = useMemo(() => {
    const months = CHART_PERIOD_MONTHS[chartPeriod] || 6
    const buckets = getMonthRangeBuckets(months, referenceNow)
    const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]))

    dashboardData.orders.forEach((order) => {
      const cKey = getMonthKey(order.createdAt)
      if (cKey && byKey[cKey]) byKey[cKey].orders += 1
      if (order.status === 'DELIVERED') {
        const dKey = getMonthKey(order.deliveredAt || order.updatedAt || order.createdAt)
        if (dKey && byKey[dKey]) byKey[dKey].delivered += 1
      }
    })

    return buckets
  }, [dashboardData.orders, chartPeriod, referenceNow])

  const orderStatusSegments = useMemo(() => {
    const orders = dashboardData.orders
    return [
      {
        label: 'Confirmed',
        count: orders.filter((o) => o.status === 'ORDER_CONFIRMED').length,
        color: '#D4D4D8',
        dotColor: '#A1A1AA',
      },
      {
        label: 'In Production',
        count: orders.filter(
          (o) => o.status === 'IN_PRODUCTION' || o.status === 'QUALITY_CHECK'
        ).length,
        color: '#71717A',
        dotColor: '#71717A',
      },
      {
        label: 'Delivered / Shipped',
        count: orders.filter(
          (o) => o.status === 'DELIVERED' || o.status === 'SHIPPED'
        ).length,
        color: '#A1A1AA',
        dotColor: '#D4D4D8',
      },
    ]
  }, [dashboardData.orders])

  const recentActivities = useMemo(() => {
    const events = []

    dashboardData.orders.forEach((o) => {
      const ts = o.updatedAt || o.createdAt
      const badgeMap = {
        ORDER_CONFIRMED: 'Confirmed',
        IN_PRODUCTION: 'In Production',
        QUALITY_CHECK: 'Quality Check',
        SHIPPED: 'Shipped',
        DELIVERED: 'Delivered',
        CANCELLED: 'Cancelled',
      }
      events.push({
        id: `ord-${o.id}`,
        text: `Order #${o.orderCode} (${o.productName} • ${o.quantity} pcs)`,
        time: formatDateTime(ts),
        sortTs: new Date(ts).getTime() || 0,
        badge: badgeMap[o.status] || o.status,
        path: '/company/orders',
      })
    })

    dashboardData.queries.forEach((q) => {
      const ts = q.quotation?.respondedAt || q.updatedAt || q.submittedAt
      const label = q.quotation
        ? `Quotation sent for ${q.queryCode} (${q.customer?.name || 'Customer'})`
        : `New query ${q.queryCode} from ${q.customer?.name || 'Customer'}`
      events.push({
        id: `qry-${q.id}`,
        text: label,
        time: formatDateTime(ts),
        sortTs: new Date(ts).getTime() || 0,
        badge: q.quotation ? 'Responded' : 'Query',
        path: '/company/customer-queries',
      })
    })

    dashboardData.contracts.forEach((c) => {
      const ts = c.createdAt
      events.push({
        id: `con-${c.id}`,
        text: `Contract ${c.contractCode} assigned to ${c.contractor?.name || 'Contractor'}`,
        time: formatDateTime(ts),
        sortTs: new Date(ts).getTime() || 0,
        badge: c.status,
        path: '/company/contracts',
      })
    })

    return events.sort((a, b) => b.sortTs - a.sortTs).slice(0, 6)
  }, [dashboardData.orders, dashboardData.queries, dashboardData.contracts])

  const upcomingDeliveries = useMemo(() => {
    const todayMidnight = new Date(
      referenceNow.getFullYear(),
      referenceNow.getMonth(),
      referenceNow.getDate()
    )
    return dashboardData.orders
      .filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
      .sort(
        (a, b) =>
          new Date(a.expectedDeliveryDate || 0).getTime() -
          new Date(b.expectedDeliveryDate || 0).getTime()
      )
      .slice(0, 6)
      .map((o) => {
        const due = o.expectedDeliveryDate ? new Date(o.expectedDeliveryDate) : null
        const delayed = due && !Number.isNaN(due.getTime()) && due < todayMidnight
        return {
          id: o.orderCode,
          product: o.productName,
          dueDate: formatShortDate(o.expectedDeliveryDate),
          status: delayed ? 'Delayed' : 'On Track',
        }
      })
  }, [dashboardData.orders, referenceNow])

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return recentActivities.slice(0, 4)
    return recentActivities.filter(
      (item) =>
        item.text.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q)
    )
  }, [recentActivities, searchQuery])

  const filteredDeliveries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return upcomingDeliveries
    return upcomingDeliveries.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.product.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q) ||
        item.dueDate.toLowerCase().includes(q)
    )
  }, [upcomingDeliveries, searchQuery])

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
                    : item.id === 'dashboard'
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

            {/* Search Input */}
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
                placeholder="Search orders, queries, products..."
                className="w-full bg-[#161618] border border-white/[0.08] focus:border-white/[0.2] rounded-xl pl-10 pr-4 py-2 text-[13px] text-zinc-200 placeholder:text-zinc-500 outline-none transition-colors"
              />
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

        {/* Main Dashboard Canvas */}
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Welcome Header + Date Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
                Welcome back, {loading ? '...' : displayName}!
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                Here&apos;s an overview of your manufacturing journey with KnitOps.
              </p>
            </div>

            <div className="relative self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setGlobalPeriodOpen((p) => !p)}
                className="flex items-center gap-2.5 bg-[#161618] hover:bg-[#1B1B1E] border border-white/[0.09] rounded-xl px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path d="M8 2v4M16 2v4M3 10h18" />
                </svg>
                <span>{globalPeriod}</span>
                <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {globalPeriodOpen && (
                <div className="absolute right-0 mt-1.5 z-20 w-40 rounded-xl bg-[#18181B] border border-white/[0.1] py-1 shadow-xl">
                  {Object.keys(GLOBAL_PERIOD_MONTHS).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        setGlobalPeriod(period)
                        setGlobalPeriodOpen(false)
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                        globalPeriod === period
                          ? 'text-white bg-white/[0.07]'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 4 KPI Stat Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.id}
                onClick={() => navigate(kpi.path)}
                className="rounded-xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.12] px-5 py-4 flex items-end justify-between gap-3 transition-colors cursor-pointer"
              >
                <div>
                  <KpiIcon id={kpi.id} />
                  <div className="text-[26px] font-semibold text-white leading-tight mt-2.5 tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-[12.5px] text-zinc-400 mt-0.5">{kpi.label}</div>
                </div>

                <div className="pb-0.5 shrink-0">
                  <Sparkline points={kpi.points} id={kpi.id} />
                </div>
              </div>
            ))}
          </section>

          {/* Middle Charts Row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Orders & Delivery Trend */}
            <div className="lg:col-span-8 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 20v-4M9 20v-8M14 20v-12M19 20V5" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Orders &amp; Delivery Trend</h2>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setChartPeriodOpen((p) => !p)}
                    className="flex items-center gap-2 bg-[#1B1B1F] hover:bg-[#222227] border border-white/[0.08] rounded-lg px-3 py-1.5 text-[12px] text-zinc-300 transition-colors cursor-pointer"
                  >
                    <span>{chartPeriod}</span>
                    <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {chartPeriodOpen && (
                    <div className="absolute right-0 mt-1.5 z-20 w-32 rounded-xl bg-[#18181B] border border-white/[0.1] py-1 shadow-xl">
                      {Object.keys(CHART_PERIOD_MONTHS).map((period) => (
                        <button
                          key={period}
                          type="button"
                          onClick={() => {
                            setChartPeriod(period)
                            setChartPeriodOpen(false)
                          }}
                          className={`w-full text-left px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                            chartPeriod === period
                              ? 'text-white bg-white/[0.07]'
                              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                          }`}
                        >
                          {period}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-5 pl-9 mt-2 mb-1 text-[12px]">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <span className="w-2 h-2 rounded-full bg-zinc-200" />
                  Orders
                </span>
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <span className="w-2 h-2 rounded-full bg-zinc-500" />
                  Delivered
                </span>
              </div>

              <OrderDeliveryChart series={trendData} />
            </div>

            {/* Order Status Donut */}
            <div className="lg:col-span-4 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center gap-2.5 mb-3">
                <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11 2.05V13h10.95c-.5 5.05-4.76 9-9.95 9-5.52 0-10-4.48-10-10 0-5.19 3.95-9.45 9-9.95Zm2 0A10.01 10.01 0 0 1 21.95 11H13V2.05Z" />
                </svg>
                <h2 className="text-[15px] font-semibold text-white">Order Status</h2>
              </div>

              <OrderStatusDonut segments={orderStatusSegments} />
            </div>
          </section>

          {/* Bottom Cards Row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Recent Activities */}
            <div className="lg:col-span-6 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Recent Activities</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/company/orders')}
                  className="text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  View All →
                </button>
              </div>

              <div className="divide-y divide-white/[0.05] flex-1">
                {filteredActivities.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4">No matching activities found.</p>
                ) : (
                  filteredActivities.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(item.path)}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#1F1F23] border border-white/[0.08] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                            <path d="M14 3v5h5" />
                            <path d="M9 13h6M9 17h4" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] text-zinc-200 group-hover:text-white leading-snug truncate">
                            {item.text}
                          </p>
                          <p className="text-[11.5px] text-zinc-500 mt-0.5">{item.time}</p>
                        </div>
                      </div>

                      <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#1C1C20] border border-white/[0.1] text-[11px] font-medium text-zinc-300">
                        {item.badge}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Deliveries */}
            <div className="lg:col-span-6 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 5a2 2 0 0 0-2 2v9h2.1a3 3 0 0 0 5.8 0h6.2a3 3 0 0 0 5.8 0H23v-4.2a2 2 0 0 0-.5-1.3l-2.6-3A2 2 0 0 0 18.4 7H16V5H3Zm13 4h2.4l2.1 2.4V13H16V9ZM6 17.5A1.5 1.5 0 1 1 6 14.5a1.5 1.5 0 0 1 0 3Zm12 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Upcoming Deliveries</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/company/orders')}
                  className="text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  View All →
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[12px] font-medium text-zinc-400">
                      <th className="pb-2.5 pr-3">Order ID</th>
                      <th className="pb-2.5 pr-3">Product</th>
                      <th className="pb-2.5 pr-3">Due Date</th>
                      <th className="pb-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-[13px]">
                    {filteredDeliveries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-5 text-xs text-zinc-500">
                          No matching deliveries found.
                        </td>
                      </tr>
                    ) : (
                      filteredDeliveries.map((order) => {
                        const isOnTrack = order.status === 'On Track'
                        return (
                          <tr
                            key={order.id}
                            onClick={() => navigate('/company/orders')}
                            className="hover:bg-white/[0.02] transition-colors cursor-pointer"
                          >
                            <td className="py-3 pr-3 font-medium text-zinc-200 whitespace-nowrap">
                              {order.id}
                            </td>
                            <td className="py-3 pr-3 text-zinc-300 whitespace-nowrap">
                              {order.product}
                            </td>
                            <td className="py-3 pr-3 text-zinc-400 whitespace-nowrap">
                              {order.dueDate}
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                  isOnTrack
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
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

export default CompanyDashboard
