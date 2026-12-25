import axios from 'axios'
import React, { useEffect, useMemo, useRef, useState } from 'react'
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

const ACTIVE_ORDER_STATUSES = new Set([
  'ORDER_CONFIRMED',
  'IN_PRODUCTION',
  'QUALITY_CHECK',
  'SHIPPED',
])

function getMonthRangeBuckets(monthsCount, anchorDate = new Date()) {
  const buckets = []
  const endYear = anchorDate.getFullYear()
  const endMonth = anchorDate.getMonth()
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const d = new Date(endYear, endMonth - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    buckets.push({
      key,
      month: label,
      year: d.getFullYear(),
      monthIdx: d.getMonth(),
      orders: 0,
      delivered: 0,
    })
  }
  return buckets
}

function getMonthKey(dateInput) {
  if (!dateInput) return null
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return null
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function formatActivityTime(dateInput) {
  if (!dateInput) return '—'
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) return '—'

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24))

  const timeStr = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  if (diffDays === 0) return `Today, ${timeStr}`
  if (diffDays === 1) return `Yesterday, ${timeStr}`
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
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

function computePeriodChange(currentCount, previousCount) {
  if (previousCount === 0) {
    if (currentCount === 0) {
      return { text: '0%', tone: 'neutral', arrow: '•' }
    }
    return { text: `+${currentCount} new`, tone: 'up', arrow: '↑' }
  }
  const pct = Math.round(((currentCount - previousCount) / previousCount) * 100)
  if (pct > 0) return { text: `+${pct}%`, tone: 'up', arrow: '↑' }
  if (pct < 0) return { text: `${pct}%`, tone: 'down', arrow: '↓' }
  return { text: '0%', tone: 'neutral', arrow: '•' }
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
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
    case 'catalog':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <path d="M9 10.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5" />
          <path d="M8 7.5h8" />
        </svg>
      )
    case 'submit-query':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          <path d="M12 12v4M10 14h4" />
        </svg>
      )
    case 'my-queries':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      )
    case 'quotations':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
          <path d="M9 10h6M9 14h6M9 18h3" />
        </svg>
      )
    case 'my-orders':
    default:
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
          <path d="m9.5 15 1.8 1.8 3.4-3.6" />
        </svg>
      )
  }
}

function FoldedKnitwearGraphic() {
  return (
    <svg
      viewBox="0 0 220 96"
      className="w-full h-24 object-cover block select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bgShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1B1E" />
          <stop offset="55%" stopColor="#26262A" />
          <stop offset="100%" stopColor="#141416" />
        </linearGradient>
        <linearGradient id="sweaterTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C7C82" />
          <stop offset="55%" stopColor="#4F4F54" />
          <stop offset="100%" stopColor="#2B2B2F" />
        </linearGradient>
        <linearGradient id="sweaterMid1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B3B40" />
          <stop offset="50%" stopColor="#5C5C62" />
          <stop offset="100%" stopColor="#262629" />
        </linearGradient>
        <linearGradient id="sweaterMid2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2C2C30" />
          <stop offset="55%" stopColor="#46464B" />
          <stop offset="100%" stopColor="#1E1E21" />
        </linearGradient>
        <linearGradient id="sweaterBot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1F1F23" />
          <stop offset="55%" stopColor="#343438" />
          <stop offset="100%" stopColor="#171719" />
        </linearGradient>
        <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="45%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
        <pattern id="knitWeave" width="6" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2 Q1.5 0.5 3 2 T6 2" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
        </pattern>
      </defs>

      <rect width="220" height="96" fill="url(#bgShade)" />
      <path d="M0 18 Q55 30 90 96" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" />
      <path d="M18 0 Q65 28 115 96" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#sweaterBot)" />
      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#knitWeave)" />

      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#sweaterMid2)" />
      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#knitWeave)" />

      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#sweaterMid1)" />
      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#knitWeave)" />

      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#sweaterTop)" />
      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#knitWeave)" />
      <path d="M66 23 Q114 16 159 22" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <path d="M59 37 Q112 43 168 36" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M55 51 Q112 58 172 51" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M52 66 Q112 73 175 66" fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="1.2" />

      <rect width="220" height="96" fill="url(#fadeBottom)" />
    </svg>
  )
}

function Sparkline({ points, id }) {
  const safePoints = points.length >= 2 ? points : [0, ...(points.length ? points : [0])]
  const width = 68
  const height = 28
  const max = Math.max(...safePoints)
  const min = Math.min(...safePoints)
  const isFlatZero = max === 0 && min === 0
  const range = max - min || 1

  const coords = safePoints.map((val, idx) => {
    const x = (idx / (safePoints.length - 1)) * (width - 4) + 2
    const y = isFlatZero
      ? height - 4
      : height - ((val - min) / range) * (height - 8) - 4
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
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A1A1AA" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#spark-${id})`} />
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

  const maxDataVal = Math.max(0, ...series.flatMap((d) => [d.orders, d.delivered]))
  const yMax = maxDataVal <= 5 ? 5 : Math.ceil(maxDataVal / 5) * 5
  const step = yMax / 5
  const yTicks = [yMax, yMax - step, yMax - step * 2, yMax - step * 3, yMax - step * 4, 0]

  const getX = (idx) => {
    if (series.length <= 1) return padLeft + plotW / 2
    return padLeft + (idx / (series.length - 1)) * plotW
  }
  const getY = (val) => padTop + (1 - val / yMax) * plotH

  const ordersPts = series.map((d, i) => ({
    x: getX(i),
    y: getY(d.orders),
    val: d.orders,
    month: d.month,
    key: d.key,
  }))
  const deliveredPts = series.map((d, i) => ({
    x: getX(i),
    y: getY(d.delivered),
    val: d.delivered,
    month: d.month,
    key: d.key,
  }))

  const ordersLine = ordersPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const deliveredLine = deliveredPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  const baselineY = padTop + plotH
  const ordersArea =
    ordersPts.length > 0
      ? `${ordersLine} L ${ordersPts[ordersPts.length - 1].x} ${baselineY} L ${ordersPts[0].x} ${baselineY} Z`
      : ''
  const deliveredArea =
    deliveredPts.length > 0
      ? `${deliveredLine} L ${deliveredPts[deliveredPts.length - 1].x} ${baselineY} L ${deliveredPts[0].x} ${baselineY} Z`
      : ''

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-[220px] select-none overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="ordersAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4E4E7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#E4E4E7" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="deliveredAreaGrad" x1="0" y1="0" x2="0" y2="1">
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

        {ordersArea && <path d={ordersArea} fill="url(#ordersAreaGrad)" />}
        {deliveredArea && <path d={deliveredArea} fill="url(#deliveredAreaGrad)" />}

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

        {deliveredLine && (
          <path d={deliveredLine} fill="none" stroke="#8C8C94" strokeWidth="1.9" strokeLinejoin="round" />
        )}
        {ordersLine && (
          <path d={ordersLine} fill="none" stroke="#E4E4E7" strokeWidth="2.1" strokeLinejoin="round" />
        )}

        {series.map((d, i) => {
          const op = ordersPts[i]
          const dp = deliveredPts[i]
          const isHovered = hoveredIdx === i
          const colW = plotW / Math.max(series.length - 1, 1)
          return (
            <g key={d.key}>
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
          <div className="font-medium text-zinc-200 mb-1">
            {series[hoveredIdx].month} {series[hoveredIdx].year}
          </div>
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
  const nonZeroCount = segments.filter((s) => s.count > 0).length
  const radius = 48
  const strokeWidth = 17
  const circumference = 2 * Math.PI * radius
  const gap = nonZeroCount > 1 ? 3.5 : 0

  const arcs = segments.reduce((acc, seg, idx) => {
    const sliceLen = total > 0 ? (seg.count / total) * circumference : 0
    const dashLen = sliceLen > 0 ? Math.max(sliceLen - gap, 0) : 0
    const offset = idx === 0 ? 0 : acc[idx - 1].nextOffset
    acc.push({ ...seg, dashLen, offset, nextOffset: offset - sliceLen })
    return acc
  }, [])

  const activeItem = hoveredSegment !== null ? segments[hoveredSegment] : null

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-5 flex-1 py-2">
      <div className="relative w-[134px] h-[134px] shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
          {total === 0 ? (
            <circle
              cx="65"
              cy="65"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={strokeWidth}
            />
          ) : (
            arcs.map((arc, idx) =>
              arc.count > 0 ? (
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
              ) : null
            )
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-[22px] font-semibold text-white leading-none">
            {activeItem ? activeItem.count : total}
          </span>
          <span className="text-[11px] text-zinc-400 mt-1 max-w-[74px] leading-tight">
            {activeItem ? activeItem.label : 'Active Orders'}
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

function TshirtThumb() {
  return (
    <div className="w-10 h-10 rounded-lg bg-[#232327] border border-white/[0.08] flex items-center justify-center shrink-0">
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
        <path
          d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z"
          fill="#0E0E10"
          stroke="#52525B"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M9.6 4.8a2.7 2.7 0 0 0 4.8 0"
          stroke="#3F3F46"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

const Dashboard = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [globalPeriod, setGlobalPeriod] = useState('Last 6 Months')
  const [globalPeriodOpen, setGlobalPeriodOpen] = useState(false)
  const [chartPeriod, setChartPeriod] = useState('6 Months')
  const [chartPeriodOpen, setChartPeriodOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [loading, setLoading] = useState(true)
  const [authErr, setAuthErr] = useState(false)
  const [referenceNow, setReferenceNow] = useState(() => new Date())
  const [dashboardData, setDashboardData] = useState({
    user: null,
    queries: [],
    quotations: [],
    orders: [],
  })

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

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/data/dashboard`, {
          withCredentials: true,
        })
        const payload = res.data?.data || {}
        setReferenceNow(new Date())
        setDashboardData({
          user: payload.user || null,
          queries: Array.isArray(payload.queries) ? payload.queries : [],
          quotations: Array.isArray(payload.quotations) ? payload.quotations : [],
          orders: Array.isArray(payload.orders) ? payload.orders : [],
        })
        setAuthErr(false)
      } catch (err) {
        const status = err.response?.status
        if (status === 401 || status === 404) {
          navigate('/login')
          return
        }
        if (status === 403 || status === 400) {
          setAuthErr(true)
        } else {
          setToastMsg(err.response?.data?.message || 'Unable to load dashboard data.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [navigate])

  const handleSignOut = async () => {
    try {
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/auth/logout`,
        {},
        { withCredentials: true }
      )
    } catch (err) {
      console.error(err)
    } finally {
      navigate('/login')
    }
  }

  const userName = dashboardData.user?.name || 'Customer'
  const firstName = userName.trim().split(/\s+/)[0] || 'Customer'
  const userInitials = getInitials(userName)
  const userFirstInitial = userName.trim().charAt(0).toUpperCase() || 'C'
  const userSubtitle =
    dashboardData.user?.customerType === 'ORGANIZATION'
      ? 'Organization Account'
      : dashboardData.user?.phoneNumber || 'Customer Account'

  const kpis = useMemo(() => {
    const months = GLOBAL_PERIOD_MONTHS[globalPeriod] || 6
    const now = referenceNow
    const currentStart = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
    const prevStart = new Date(now.getFullYear(), now.getMonth() - (months * 2 - 1), 1)

    const monthBuckets = getMonthRangeBuckets(months, now)
    const bucketIndexByKey = Object.fromEntries(monthBuckets.map((b, idx) => [b.key, idx]))

    const countInRange = (items, getDate) => {
      let current = 0
      let previous = 0
      const points = new Array(months).fill(0)

      items.forEach((item) => {
        const raw = getDate(item)
        if (!raw) return
        const d = new Date(raw)
        if (Number.isNaN(d.getTime())) return
        if (d >= currentStart && d <= now) {
          current += 1
          const bIdx = bucketIndexByKey[getMonthKey(d)]
          if (bIdx !== undefined) points[bIdx] += 1
        } else if (d >= prevStart && d < currentStart) {
          previous += 1
        }
      })

      return { current, previous, points }
    }

    const queryStats = countInRange(dashboardData.queries, (q) => q.submittedAt)
    const quotationStats = countInRange(dashboardData.quotations, (qt) => qt.respondedAt)

    const activeOrders = dashboardData.orders.filter((o) =>
      ACTIVE_ORDER_STATUSES.has(o.status)
    )
    const activeOrdersInRange = countInRange(activeOrders, (o) => o.createdAt)

    const deliveredOrders = dashboardData.orders.filter((o) => o.status === 'DELIVERED')
    const deliveredStats = countInRange(
      deliveredOrders,
      (o) => o.deliveredAt || o.updatedAt || o.createdAt
    )

    return [
      {
        id: 'queries',
        label: 'Total Queries',
        value: queryStats.current,
        change: computePeriodChange(queryStats.current, queryStats.previous),
        points: queryStats.points,
        path: '/customer/my-queries',
      },
      {
        id: 'quotations',
        label: 'Quotations Received',
        value: quotationStats.current,
        change: computePeriodChange(quotationStats.current, quotationStats.previous),
        points: quotationStats.points,
        path: '/customer/quotations',
      },
      {
        id: 'active',
        label: 'Active Orders',
        value: activeOrders.length,
        change: computePeriodChange(activeOrdersInRange.current, activeOrdersInRange.previous),
        points: activeOrdersInRange.points,
        path: '/customer/my-orders',
      },
      {
        id: 'delivered',
        label: 'Delivered Orders',
        value: deliveredStats.current,
        change: computePeriodChange(deliveredStats.current, deliveredStats.previous),
        points: deliveredStats.points,
        path: '/customer/my-orders',
      },
    ]
  }, [dashboardData.queries, dashboardData.quotations, dashboardData.orders, globalPeriod, referenceNow])

  const trendData = useMemo(() => {
    const months = CHART_PERIOD_MONTHS[chartPeriod] || 6
    const buckets = getMonthRangeBuckets(months, referenceNow)
    const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]))

    dashboardData.orders.forEach((order) => {
      const createdKey = getMonthKey(order.createdAt)
      if (createdKey && byKey[createdKey]) {
        byKey[createdKey].orders += 1
      }
      if (order.status === 'DELIVERED') {
        const delKey = getMonthKey(order.deliveredAt || order.updatedAt)
        if (delKey && byKey[delKey]) {
          byKey[delKey].delivered += 1
        }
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
        color: '#A1A1AA',
        dotColor: '#71717A',
      },
      {
        label: 'In Production',
        count: orders.filter((o) => o.status === 'IN_PRODUCTION').length,
        color: '#D4D4D8',
        dotColor: '#D4D4D8',
      },
      {
        label: 'Quality Check',
        count: orders.filter((o) => o.status === 'QUALITY_CHECK').length,
        color: '#71717A',
        dotColor: '#A1A1AA',
      },
      {
        label: 'Shipped',
        count: orders.filter((o) => o.status === 'SHIPPED').length,
        color: '#52525B',
        dotColor: '#E4E4E7',
      },
    ]
  }, [dashboardData.orders])

  const recentActivity = useMemo(() => {
    const events = []

    dashboardData.orders.forEach((o) => {
      if (o.status === 'DELIVERED') {
        const ts = o.deliveredAt || o.updatedAt || o.createdAt
        events.push({
          id: `ord-del-${o.id}`,
          text: `Order #${o.orderCode} (${o.productName}) has been delivered`,
          timestamp: new Date(ts).getTime() || 0,
          time: formatActivityTime(ts),
          type: 'dot',
          dotClass: 'bg-emerald-400',
          path: '/customer/my-orders',
        })
      } else if (o.status === 'SHIPPED') {
        const ts = o.shippedAt || o.updatedAt || o.createdAt
        events.push({
          id: `ord-ship-${o.id}`,
          text: `Shipment for Order #${o.orderCode} is on the way`,
          timestamp: new Date(ts).getTime() || 0,
          time: formatActivityTime(ts),
          type: 'truck',
          path: '/customer/my-orders',
        })
      } else if (o.status === 'CANCELLED') {
        const ts = o.updatedAt || o.createdAt
        events.push({
          id: `ord-can-${o.id}`,
          text: `Order #${o.orderCode} was cancelled`,
          timestamp: new Date(ts).getTime() || 0,
          time: formatActivityTime(ts),
          type: 'dot',
          dotClass: 'bg-rose-400',
          path: '/customer/my-orders',
        })
      } else {
        const ts = o.createdAt
        events.push({
          id: `ord-conf-${o.id}`,
          text: `Order #${o.orderCode} (${o.productName}) has been confirmed`,
          timestamp: new Date(ts).getTime() || 0,
          time: formatActivityTime(ts),
          type: 'dot',
          dotClass: 'bg-zinc-200',
          path: '/customer/my-orders',
        })
      }
    })

    dashboardData.quotations.forEach((qt) => {
      const code = qt.query?.queryCode || qt.id
      const prod = qt.query?.product?.productName
      events.push({
        id: `qt-${qt.id}`,
        text: prod
          ? `Quotation for #${code} (${prod}) is ready`
          : `Quotation for #${code} is ready`,
        timestamp: new Date(qt.respondedAt).getTime() || 0,
        time: formatActivityTime(qt.respondedAt),
        type: 'dot',
        dotClass: 'bg-zinc-400',
        path: '/customer/quotations',
      })
    })

    dashboardData.queries.forEach((q) => {
      const prod = q.product?.productName || 'Custom Garment'
      let text = `Query #${q.queryCode} (${prod}) submitted`
      let dotClass = 'bg-zinc-500'
      let ts = q.submittedAt

      if (q.status === 'QUOTATION_ACCEPTED') {
        text = `Query #${q.queryCode} quotation accepted`
        dotClass = 'bg-zinc-300'
        ts = q.updatedAt || q.submittedAt
      } else if (q.status === 'QUOTATION_REJECTED') {
        text = `Query #${q.queryCode} quotation declined`
        dotClass = 'bg-zinc-500'
        ts = q.updatedAt || q.submittedAt
      } else if (q.status === 'UNDER_REVIEW') {
        text = `Query #${q.queryCode} (${prod}) is under review`
        dotClass = 'bg-zinc-300'
        ts = q.updatedAt || q.submittedAt
      }

      events.push({
        id: `qry-${q.id}`,
        text,
        timestamp: new Date(ts).getTime() || 0,
        time: formatActivityTime(ts),
        type: 'dot',
        dotClass,
        path: '/customer/my-queries',
      })
    })

    return events.sort((a, b) => b.timestamp - a.timestamp)
  }, [dashboardData.orders, dashboardData.quotations, dashboardData.queries])

  const upcomingDeliveries = useMemo(() => {
    const now = referenceNow.getTime()
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000

    return dashboardData.orders
      .filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
      .sort(
        (a, b) =>
          new Date(a.expectedDeliveryDate).getTime() - new Date(b.expectedDeliveryDate).getTime()
      )
      .map((o) => {
        const dueMs = new Date(o.expectedDeliveryDate).getTime()
        let deliveryStatus = 'On Track'
        let badgeTone = 'emerald'
        let hasArrow = false

        if (!Number.isNaN(dueMs)) {
          if (dueMs < now) {
            deliveryStatus = 'Delayed'
            badgeTone = 'rose'
            hasArrow = true
          } else if (dueMs - now <= threeDaysMs && o.status === 'ORDER_CONFIRMED') {
            deliveryStatus = 'At Risk'
            badgeTone = 'amber'
            hasArrow = true
          }
        }

        return {
          id: o.orderCode,
          orderId: o.id,
          productName: o.productName,
          due: formatShortDate(o.expectedDeliveryDate),
          status: deliveryStatus,
          badgeTone,
          hasArrow,
        }
      })
  }, [dashboardData.orders, referenceNow])

  const filteredActivity = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const source = q
      ? recentActivity.filter((item) => item.text.toLowerCase().includes(q))
      : recentActivity
    return source.slice(0, 4)
  }, [recentActivity, searchQuery])

  const filteredDeliveries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const source = q
      ? upcomingDeliveries.filter(
          (item) =>
            item.id.toLowerCase().includes(q) ||
            item.productName.toLowerCase().includes(q) ||
            item.status.toLowerCase().includes(q) ||
            item.due.toLowerCase().includes(q)
        )
      : upcomingDeliveries
    return source.slice(0, 3)
  }, [upcomingDeliveries, searchQuery])

  const handleOpenNewQuery = () => {
    navigate('/customer/submit-query')
  }

  return authErr ? (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-200 flex items-center justify-center p-6">
      <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-6 text-center space-y-3">
        <h1 className="text-lg font-semibold text-white">You don&apos;t have access to this page</h1>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="px-4 py-2 rounded-xl bg-[#232327] text-xs font-medium text-white cursor-pointer"
        >
          Go to Login
        </button>
      </div>
    </div>
  ) : (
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
              viewBox="0 0 36 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15.5 7.5a2.6 2.6 0 1 1 5-1c0 1.4-1.2 2.1-2.5 2.8v2.1" />
              <path d="M18 11.4 3.5 19.6c-1.1.6-.7 2.4.6 2.4h27.8c1.3 0 1.7-1.8.6-2.4L18 11.4Z" />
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
                    } else if (item.id === 'submit-query') {
                      handleOpenNewQuery()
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

        {/* Bottom Sidebar Promo & Profile */}
        <div className="space-y-3.5 mt-6">
          {/* Promo Card */}
          <div className="rounded-xl bg-[#161618] border border-white/[0.08] overflow-hidden">
            <FoldedKnitwearGraphic />
            <div className="px-3.5 pb-3.5 pt-1 text-center">
              <p className="text-[13px] font-medium text-zinc-100 leading-snug">
                Need Custom
                <br />
                Manufacturing Solution?
              </p>
              <button
                type="button"
                onClick={handleOpenNewQuery}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-[#1F1F23] hover:bg-[#27272C] border border-white/[0.12] text-[12px] font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                Submit New Query →
              </button>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#141416] border border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#D4D4D8] text-[#111113] flex items-center justify-center text-xs font-semibold shrink-0">
                {userFirstInitial}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-zinc-100 truncate">{userName}</div>
                <div className="text-[11px] text-zinc-500 truncate">{userSubtitle}</div>
              </div>
            </div>
            <button
              type="button"
              title="Sign out"
              onClick={handleSignOut}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between gap-4 bg-[#0D0D0F]">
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
                placeholder="Search products, queries, orders..."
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
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer relative"
              aria-label="Notifications"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
                <path d="M9.5 17a2.5 2.5 0 0 0 5 0" />
              </svg>
            </button>

            {notificationsOpen && (
              <div className="absolute right-10 top-11 z-30 w-72 rounded-xl bg-[#18181B] border border-white/[0.1] p-3 shadow-2xl">
                <div className="text-xs font-semibold text-zinc-200 mb-2">Notifications</div>
                {recentActivity.length === 0 ? (
                  <div className="p-2 rounded-lg bg-white/[0.03] text-xs text-zinc-400">
                    No notifications yet.
                  </div>
                ) : (
                  <div className="space-y-2 text-xs text-zinc-400">
                    {recentActivity.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setNotificationsOpen(false)
                          navigate(item.path)
                        }}
                        className="p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] cursor-pointer transition-colors"
                      >
                        <div>{item.text}</div>
                        <div className="text-[10.5px] text-zinc-500 mt-0.5">{item.time}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title={userName}
              className="w-8 h-8 rounded-full bg-[#242428] border border-white/[0.1] flex items-center justify-center text-[11px] font-semibold text-zinc-200 hover:border-white/[0.22] transition-colors cursor-pointer"
            >
              {userInitials}
            </button>
          </div>
        </header>

        {/* Main Dashboard Canvas */}
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Welcome Header + Date Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight flex items-center gap-2">
                <span>Welcome back, {loading ? '...' : firstName}!</span>
                <span className="text-[22px]" role="img" aria-label="wave">
                  👋
                </span>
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
                className="rounded-xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.12] px-4 py-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#202024] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-[17px] h-[17px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 3v5h5" />
                      <path d="M9 13h6M9 17h4" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[12.5px] text-zinc-400 leading-tight">{kpi.label}</div>
                    <div className="text-[24px] font-semibold text-white leading-tight mt-1 tabular-nums">
                      {loading ? '—' : kpi.value}
                    </div>
                    <div
                      className={`text-[12px] font-medium mt-1 flex items-center gap-1 ${
                        kpi.change.tone === 'up'
                          ? 'text-emerald-400'
                          : kpi.change.tone === 'down'
                            ? 'text-rose-400'
                            : 'text-zinc-400'
                      }`}
                    >
                      <span>{kpi.change.arrow}</span>
                      <span>{kpi.change.text}</span>
                    </div>
                  </div>
                </div>

                <div className="self-end pb-0.5 shrink-0">
                  <Sparkline points={kpi.points} id={kpi.id} />
                </div>
              </div>
            ))}
          </section>

          {/* Middle Charts Row */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Order & Delivery Trend */}
            <div className="lg:col-span-8 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 20v-4M9 20v-8M14 20v-12M19 20V5" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Order &amp; Delivery Trend</h2>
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
            {/* Recent Activity */}
            <div className="lg:col-span-4 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Recent Activity</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/customer/my-queries')}
                  className="text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  View All →
                </button>
              </div>

              <div className="relative space-y-4">
                {filteredActivity.length > 1 && (
                  <div className="absolute left-[9px] top-3 bottom-5 w-px bg-white/[0.1]" />
                )}

                {loading ? (
                  <p className="text-xs text-zinc-500 py-4">Loading recent activity...</p>
                ) : filteredActivity.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4">No recent activity found.</p>
                ) : (
                  filteredActivity.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(item.path)}
                      className="relative flex items-start gap-3 cursor-pointer group"
                    >
                      {item.type === 'truck' ? (
                        <div className="w-[19px] h-[19px] rounded-full bg-[#1F1F23] border border-white/[0.12] flex items-center justify-center shrink-0 mt-0.5 z-10">
                          <svg className="w-2.5 h-2.5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 18V6H4v12h10ZM14 10h4l3 3v5h-7v-8Z" />
                            <circle cx="7.5" cy="18.5" r="1.5" />
                            <circle cx="17.5" cy="18.5" r="1.5" />
                          </svg>
                        </div>
                      ) : (
                        <span
                          className={`w-[10px] h-[10px] rounded-full ${item.dotClass} shrink-0 ml-[4.5px] mr-[4.5px] mt-1.5 z-10 ring-4 ring-[#151517]`}
                        />
                      )}

                      <div className="min-w-0">
                        <p className="text-[13px] text-zinc-200 group-hover:text-white leading-snug transition-colors">
                          {item.text}
                        </p>
                        <p className="text-[11.5px] text-zinc-500 mt-0.5">{item.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Deliveries */}
            <div className="lg:col-span-4 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 5a2 2 0 0 0-2 2v9h2.1a3 3 0 0 0 5.8 0h6.2a3 3 0 0 0 5.8 0H23v-4.2a2 2 0 0 0-.5-1.3l-2.6-3A2 2 0 0 0 18.4 7H16V5H3Zm13 4h2.4l2.1 2.4V13H16V9ZM6 17.5A1.5 1.5 0 1 1 6 14.5a1.5 1.5 0 0 1 0 3Zm12 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Upcoming Deliveries</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/customer/my-orders')}
                  className="text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  View All →
                </button>
              </div>

              <div className="divide-y divide-white/[0.05] flex-1 flex flex-col justify-start">
                {loading ? (
                  <p className="text-xs text-zinc-500 py-4">Loading upcoming deliveries...</p>
                ) : filteredDeliveries.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4">No upcoming deliveries found.</p>
                ) : (
                  filteredDeliveries.map((order) => {
                    const badgeClasses =
                      order.badgeTone === 'emerald'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : order.badgeTone === 'rose'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'

                    return (
                      <div
                        key={order.orderId}
                        onClick={() => navigate('/customer/my-orders')}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <TshirtThumb />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-zinc-100 group-hover:text-white truncate">
                              Order #{order.id}
                            </div>
                            <div className="text-[11.5px] text-zinc-500 mt-0.5 truncate">
                              {order.productName} • Due: {order.due}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badgeClasses}`}
                          >
                            {order.status}
                          </span>
                          {order.hasArrow && (
                            <svg className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m9 18 6-6-6-6" />
                            </svg>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="lg:col-span-4 rounded-xl bg-[#151517] border border-white/[0.07] p-5 flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
                </svg>
                <h2 className="text-[15px] font-semibold text-white">Quick Actions</h2>
              </div>

              <button
                type="button"
                onClick={handleOpenNewQuery}
                className="flex-1 rounded-xl bg-[#1A1A1D] hover:bg-[#202024] border border-white/[0.08] hover:border-white/[0.15] px-6 py-7 flex flex-col items-center justify-center text-center transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-full border border-zinc-400/70 group-hover:border-white flex items-center justify-center text-zinc-200 transition-colors">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <div className="text-[15px] font-semibold text-white mt-3">Submit New Query</div>
                <p className="text-[12px] text-zinc-400 mt-1 max-w-[205px] leading-relaxed">
                  Get a quote for your manufacturing requirements
                </p>
              </button>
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

export default Dashboard
