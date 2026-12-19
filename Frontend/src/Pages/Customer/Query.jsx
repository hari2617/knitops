import axios from 'axios'
import React, { useEffect, useRef, useState } from 'react'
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

const PRODUCT_OPTIONS = [
  { id: "a3f8c2d1-7b64-4e91-9a25-6c8d1f3b5027", name: 'Cotton T-Shirt', defaultFabric: '100% Cotton', defaultGsm: '180' },
  { id: "b7e4d9a2-3c81-4f56-8b12-9d6a2e5c7031", name: 'Classic Cotton T-Shirt', defaultFabric: '100% Cotton', defaultGsm: '180' },
  { id: "c2d9a5f1-8e43-4b76-a912-5f3d7c8e2046", name: 'Polo T-Shirt', defaultFabric: '100% Cotton', defaultGsm: '220' },
  { id: "d8a1f6c3-5b92-4e07-8c34-2a9d6f1b5038", name: 'Crew Neck Sweatshirt', defaultFabric: 'Cotton Blend', defaultGsm: '280' },
  { id: "e5b2c8d4-9f61-4a37-b825-1c6d3e9f7042", name: 'Hoodie', defaultFabric: 'Cotton Blend', defaultGsm: '320' },
  { id: "f1c7a3d9-2e85-4b64-9d31-7a5e8c2f6049", name: 'Long Sleeve T-Shirt', defaultFabric: '100% Cotton', defaultGsm: '180' },
  { id: "92e7b4a1-6c53-4d89-a215-8f3b7e1c6042", name: 'Custom Knitwear', defaultFabric: 'Cotton Blend', defaultGsm: '240' },
];

const FABRIC_OPTIONS = [
  '100% Cotton',
  'Cotton Blend',
  'Organic Cotton',
  'French Terry',
  'Piqué Knit',
  'Fleece',
]

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL']

const INITIAL_COLORS = [
  { id: 'black', name: 'Jet Black', hex: '#0B0B0D' },
  { id: 'white', name: 'Optic White', hex: '#F4F4F5' },
  { id: 'navy', name: 'Midnight Navy', hex: '#1E2A4A' },
  { id: 'charcoal', name: 'Charcoal', hex: '#52525B' },
  { id: 'sand', name: 'Warm Sand', hex: '#DDD6CE' },
]

const CUSTOMIZATION_OPTIONS = [
  'Yes - Logo Printing',
  'Yes - Embroidery',
  'Yes - Screen Printing',
  'Yes - Custom Woven Label',
  'No Customization',
]

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: 'Submit Your Query',
    desc: 'Share your product requirements and delivery date.',
  },
  {
    step: 2,
    title: 'We Check Feasibility',
    desc: 'Our team will verify materials, machines and manpower.',
  },
  {
    step: 3,
    title: 'Get Quotation',
    desc: 'Receive cost and delivery options within 1–2 business days.',
  },
  {
    step: 4,
    title: 'Accept & Proceed',
    desc: 'Confirm the quotation to convert it into an official order.',
  },
]

function NavIcon({ id, active }) {
  const stroke = active ? '#FFFFFF' : '#8E8E95'
  switch (id) {
    case 'dashboard':
      return (
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7">
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" />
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 8h14l1 12H4L5 8Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
          <path
            d="M12 12v4M10 14h4"
            stroke={active ? '#161618' : stroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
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
        <linearGradient id="queryBgShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1B1E" />
          <stop offset="55%" stopColor="#26262A" />
          <stop offset="100%" stopColor="#141416" />
        </linearGradient>
        <linearGradient id="querySweaterTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C7C82" />
          <stop offset="55%" stopColor="#4F4F54" />
          <stop offset="100%" stopColor="#2B2B2F" />
        </linearGradient>
        <linearGradient id="querySweaterMid1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B3B40" />
          <stop offset="50%" stopColor="#5C5C62" />
          <stop offset="100%" stopColor="#262629" />
        </linearGradient>
        <linearGradient id="querySweaterMid2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2C2C30" />
          <stop offset="55%" stopColor="#46464B" />
          <stop offset="100%" stopColor="#1E1E21" />
        </linearGradient>
        <linearGradient id="querySweaterBot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1F1F23" />
          <stop offset="55%" stopColor="#343438" />
          <stop offset="100%" stopColor="#171719" />
        </linearGradient>
        <linearGradient id="queryFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="45%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
        <pattern id="queryKnitWeave" width="6" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2 Q1.5 0.5 3 2 T6 2" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
        </pattern>
      </defs>

      <rect width="220" height="96" fill="url(#queryBgShade)" />
      <path d="M0 18 Q55 30 90 96" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" />
      <path d="M18 0 Q65 28 115 96" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#querySweaterBot)" />
      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#queryKnitWeave)" />

      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#querySweaterMid2)" />
      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#queryKnitWeave)" />

      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#querySweaterMid1)" />
      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#queryKnitWeave)" />

      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#querySweaterTop)" />
      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#queryKnitWeave)" />
      <path d="M66 23 Q114 16 159 22" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <path d="M59 37 Q112 43 168 36" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M55 51 Q112 58 172 51" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M52 66 Q112 73 175 66" fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="1.2" />

      <rect width="220" height="96" fill="url(#queryFadeBottom)" />
    </svg>
  )
}

function HeaderFabricBackdrop() {
  return (
    <svg
      viewBox="0 0 600 180"
      preserveAspectRatio="xMaxYMid slice"
      className="pointer-events-none select-none absolute top-0 right-0 w-[56%] h-[180px] opacity-40"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hdrFold1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B3D44" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#141518" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="hdrMask" cx="72%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <mask id="hdrFadeMask">
          <rect width="600" height="180" fill="url(#hdrMask)" />
        </mask>
      </defs>
      <g mask="url(#hdrFadeMask)">
        <path d="M120 175 C230 95, 360 35, 600 -10 L600 95 C420 120, 290 155, 160 180 Z" fill="url(#hdrFold1)" />
        <path d="M210 180 C320 115, 440 65, 600 35 L600 165 L260 180 Z" fill="url(#hdrFold1)" />
        <path d="M140 165 C250 92, 370 36, 590 -5" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
        <path d="M245 170 C345 112, 455 68, 595 40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
      </g>
    </svg>
  )
}

function HelpTshirtGraphic() {
  return (
    <svg
      viewBox="0 0 140 130"
      className="pointer-events-none select-none absolute -right-4 -bottom-4 w-36 h-32 opacity-90"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="helpShirtGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#323338" />
          <stop offset="55%" stopColor="#1F2024" />
          <stop offset="100%" stopColor="#121316" />
        </linearGradient>
      </defs>
      <path
        d="M52 12 Q78 24 104 12 L124 22 L145 58 L122 72 L112 52 L112 135 L38 135 L38 52 L28 72 L5 58 L26 22 Z"
        fill="url(#helpShirtGrad)"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M54 14 Q78 26 102 14" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" />
      <path d="M46 62 Q52 94 48 128" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
    </svg>
  )
}

function hsvToHex(h, s, v) {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  let r = 0
  let g = 0
  let b = 0

  if (h >= 0 && h < 60) {
    r = c
    g = x
  } else if (h >= 60 && h < 120) {
    r = x
    g = c
  } else if (h >= 120 && h < 180) {
    g = c
    b = x
  } else if (h >= 180 && h < 240) {
    g = x
    b = c
  } else if (h >= 240 && h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }

  const toHex = (n) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase()

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function hexToHsv(hex) {
  const clean = hex.replace('#', '')
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return null
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  const s = max === 0 ? 0 : d / max
  const v = max

  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }

  return { h, s, v }
}

function ColorWheelPicker({ initialHex = '#2563EB', onAdd, onClose }) {
  const initialHsv = hexToHsv(initialHex) || { h: 224, s: 0.84, v: 0.92 }
  const [hsv, setHsv] = useState(initialHsv)
  const [hexInput, setHexInput] = useState(initialHex.toUpperCase())
  const wheelRef = useRef(null)
  const sliderRef = useRef(null)
  const draggingRef = useRef(null)

  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v)
  const fullBrightnessHex = hsvToHex(hsv.h, hsv.s, 1)

  const updateFromWheel = (clientX, clientY) => {
    const el = wheelRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const radius = rect.width / 2
    const cx = rect.left + radius
    const cy = rect.top + radius
    const dx = clientX - cx
    const dy = clientY - cy
    const dist = Math.min(Math.hypot(dx, dy), radius)
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
    const hue = (360 - ((angleDeg + 360) % 360)) % 360
    const sat = dist / radius

    setHsv((prev) => {
      const next = { ...prev, h: hue, s: sat }
      setHexInput(hsvToHex(next.h, next.s, next.v))
      return next
    })
  }

  const updateFromSlider = (clientX) => {
    const el = sliderRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    setHsv((prev) => {
      const next = { ...prev, v: ratio }
      setHexInput(hsvToHex(next.h, next.s, next.v))
      return next
    })
  }

  useEffect(() => {
    const handleMove = (e) => {
      if (draggingRef.current === 'wheel') {
        updateFromWheel(e.clientX, e.clientY)
      } else if (draggingRef.current === 'slider') {
        updateFromSlider(e.clientX)
      }
    }
    const handleUp = () => {
      draggingRef.current = null
    }
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [])

  const handleHexChange = (val) => {
    const normalized = val.startsWith('#') ? val : `#${val}`
    setHexInput(normalized.toUpperCase())
    const parsed = hexToHsv(normalized)
    if (parsed) {
      setHsv(parsed)
    }
  }

  const wheelSize = 158
  const wheelRadius = wheelSize / 2
  const thumbAngleRad = ((360 - hsv.h) * Math.PI) / 180
  const thumbX = wheelRadius + hsv.s * wheelRadius * Math.cos(thumbAngleRad)
  const thumbY = wheelRadius + hsv.s * wheelRadius * Math.sin(thumbAngleRad)

  return (
    <div className="w-[244px] rounded-2xl bg-[#18181C] border border-white/[0.12] p-3.5 shadow-2xl space-y-3">
      <div className="text-[12px] font-semibold text-zinc-100">Color Picker</div>

      {/* Hex Preview Input Bar */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#111114] border border-white/[0.12] px-2.5 py-1.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span
            className="w-6 h-6 rounded-md border border-white/15 shrink-0"
            style={{ backgroundColor: currentHex }}
          />
          <input
            type="text"
            maxLength={7}
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            className="w-full bg-transparent text-[12.5px] font-mono text-zinc-200 outline-none uppercase"
            aria-label="Hex color code"
          />
        </div>
        <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 10l5 5 5-5H7z" />
        </svg>
      </div>

      {/* Color Wheel + Brightness Slider Card */}
      <div className="rounded-xl bg-[#121215] border border-white/[0.08] p-3.5 flex flex-col items-center gap-3.5">
        <div
          ref={wheelRef}
          onPointerDown={(e) => {
            draggingRef.current = 'wheel'
            updateFromWheel(e.clientX, e.clientY)
          }}
          className="relative rounded-full cursor-crosshair touch-none shadow-inner ring-1 ring-white/10"
          style={{
            width: wheelSize,
            height: wheelSize,
            background:
              'radial-gradient(circle closest-side, #ffffff 0%, rgba(255,255,255,0) 100%), conic-gradient(from 90deg, #ff0000, #ff00ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)',
          }}
        >
          <div
            className="pointer-events-none absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.8)]"
            style={{
              left: `${thumbX}px`,
              top: `${thumbY}px`,
              backgroundColor: fullBrightnessHex,
            }}
          />
        </div>

        {/* Brightness Slider */}
        <div
          ref={sliderRef}
          onPointerDown={(e) => {
            draggingRef.current = 'slider'
            updateFromSlider(e.clientX)
          }}
          className="relative w-full h-4 rounded-full cursor-pointer touch-none border border-white/15"
          style={{
            background: `linear-gradient(to right, #000000, ${fullBrightnessHex})`,
          }}
        >
          <div
            className="pointer-events-none absolute top-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.85)]"
            style={{
              left: `${hsv.v * 100}%`,
              backgroundColor: currentHex,
            }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-zinc-300 bg-white/[0.06] hover:bg-white/[0.1] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onAdd(currentHex)}
          className="px-3 py-1.5 rounded-lg text-[11.5px] font-semibold text-[#111113] bg-zinc-100 hover:bg-white cursor-pointer"
        >
          Add Color
        </button>
      </div>
    </div>
  )
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return 'Select date'
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const Query = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const preselectedProduct = location.state?.product

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [product, setProduct] = useState(
    preselectedProduct?.name || 'Cotton T-Shirt'
  )
  const [quantity, setQuantity] = useState(1000)
  const [fabric, setFabric] = useState(
    preselectedProduct?.fabric || '100% Cotton'
  )
  const [gsm, setGsm] = useState(
    preselectedProduct?.gsmValue ? String(preselectedProduct.gsmValue) : '180'
  )
  const [selectedSizes, setSelectedSizes] = useState(['M'])
  //const [id,setId] = useState(null)
  const [colors, setColors] = useState(INITIAL_COLORS)
  const [selectedColorCodes, setSelectedColorCodes] = useState([INITIAL_COLORS[0].hex])
  const [customColorOpen, setCustomColorOpen] = useState(false)
  const [lastPickedHex, setLastPickedHex] = useState('#2563EB')
  const [customization, setCustomization] = useState('Yes - Logo Printing')
  const [deliveryDate, setDeliveryDate] = useState('2026-01-30')
  const [notes, setNotes] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [submittedPreview, setSubmittedPreview] = useState(null)

  const searchInputRef = useRef(null)
  const dateInputRef = useRef(null)
  const fileInputRef = useRef(null)
  const colorPickerRef = useRef(null)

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
    const timer = setTimeout(() => setToastMsg(''), 3200)
    return () => clearTimeout(timer)
  }, [toastMsg])

  useEffect(() => {
    if (!customColorOpen) return undefined
    const handleOutsideClick = (e) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target)) {
        setCustomColorOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [customColorOpen])

  const handleProductChange = (nextName) => {
    setProduct(nextName)
    const found = PRODUCT_OPTIONS.find((p) => p.name === nextName)
    if (found) {
      setFabric(found.defaultFabric)
      setGsm(found.defaultGsm)
      
    }
  }

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? (prev.length > 1 ? prev.filter((s) => s !== size) : prev) : [...prev, size]
    )
  }

  const toggleColor = (hex) => {
    setSelectedColorCodes((prev) =>
      prev.includes(hex) ? (prev.length > 1 ? prev.filter((c) => c !== hex) : prev) : [...prev, hex]
    )
  }

  const handleAddCustomColor = (pickedHex) => {
    const normalizedHex = pickedHex.toUpperCase()
    setLastPickedHex(normalizedHex)
    setColors((prev) =>
      prev.some((c) => c.hex.toUpperCase() === normalizedHex)
        ? prev
        : [...prev, { id: `custom-${Date.now()}`, name: normalizedHex, hex: normalizedHex }]
    )
    setSelectedColorCodes((prev) =>
      prev.includes(normalizedHex) ? prev : [...prev, normalizedHex]
    )
    setCustomColorOpen(false)
    setToastMsg(`Added color ${normalizedHex}`)
  }

  const handleFilesAdded = (fileList) => {
    const accepted = Array.from(fileList || []).filter((f) => f.size <= 10 * 1024 * 1024)
    if (accepted.length === 0) return
    setUploadedFiles((prev) => [
      ...prev,
      ...accepted.map((f) => ({
        id: `${f.name}-${f.size}-${Date.now()}`,
        name: f.name,
        sizeKb: Math.max(1, Math.round(f.size / 1024)),
        file: f, 
      })),
    ])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!deliveryDate || quantity < 1) {
      setToastMsg('Please enter a valid quantity and delivery date.')
      return
    }
    setSubmittedPreview({
      product,
      quantity,
      fabric,
      gsm: gsm || 'Standard',
      sizes: selectedSizes,
      colors: selectedColorCodes,
      customization,
      deliveryDate: formatDisplayDate(deliveryDate),
      notes,
      filesCount: uploadedFiles.length,
    })

    callBackend()
  }

  const callBackend = async()=>{

    const form = new FormData()
    uploadedFiles.forEach((f)=>{
      form.append("images",f.file);
    })

    form.append("product", product);
    form.append("quantity", quantity);
    form.append("fabric", fabric);
    form.append("gsm", gsm);
    form.append("selectedSizes", JSON.stringify(selectedSizes));
    form.append("selectedColorCodes", JSON.stringify(selectedColorCodes));
    form.append("customization", customization);
    form.append("deliveryDate", deliveryDate);
    form.append("notes", notes);
    const selectedProduct = PRODUCT_OPTIONS.find((p) => p.name === product)
    form.append("id", selectedProduct?.id ?? "")
    setNotes("");
    setUploadedFiles([])
    

    try{
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/image/ref`,form,{withCredentials:true});
      console.log(res);
      setToastMsg("Query submitted successfully!")
    }catch(err){
      console.log(err)
    }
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

        {/* Bottom Sidebar Promo & Profile */}
        <div className="space-y-3.5 mt-6">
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
                onClick={() => setToastMsg('Support contact panel opened (frontend preview).')}
                className="mt-3 w-full py-2 px-3 rounded-lg bg-[#1F1F23] hover:bg-[#27272C] border border-white/[0.12] text-[12px] font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                Contact Us →
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#141416] border border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#D4D4D8] text-[#111113] flex items-center justify-center text-xs font-semibold shrink-0">
                R
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-zinc-100 truncate">Rohan Mehta</div>
                <div className="text-[11px] text-zinc-500 truncate">ABC Garments</div>
              </div>
            </div>
            <button
              type="button"
              title="Sign out"
              onClick={() => setToastMsg('Signed out action (frontend preview).')}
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

          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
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
                <div className="space-y-2 text-xs text-zinc-400">
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    Your query #Q-1045 has been approved.
                  </div>
                  <div className="p-2 rounded-lg bg-white/[0.03]">
                    Quotation #QT-1032 is ready for review.
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              className="w-8 h-8 rounded-full bg-[#242428] border border-white/[0.1] flex items-center justify-center text-[11px] font-semibold text-zinc-200 hover:border-white/[0.22] transition-colors cursor-pointer"
            >
              RM
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 relative overflow-hidden">
          <HeaderFabricBackdrop />

          <div className="relative z-10 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
            {/* Page Heading */}
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
                Submit Manufacturing Query
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                Tell us what you need. We&apos;ll check feasibility and get back with the best options.
              </p>
            </div>

            {/* Form + Right Rail Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Query Details Form Card */}
              <form
                onSubmit={handleSubmit}
                className="xl:col-span-8 rounded-2xl bg-[#151517] border border-white/[0.08] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center gap-2.5 pb-1">
                  <svg className="w-[18px] h-[18px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                    <path d="M14 3v5h5" />
                    <path d="M9 13h6M9 17h4" />
                  </svg>
                  <h2 className="text-[15.5px] font-semibold text-white">Query Details</h2>
                </div>

                {/* Row 1: Product + Quantity */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-[12.5px] text-zinc-300 mb-2">
                      <span>Product *</span>
                      <span className="w-1.5 h-1.5 rounded-full border border-zinc-500 inline-block" />
                    </label>
                    <div className="relative">
                      <svg
                        className="w-4 h-4 text-zinc-200 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M8.5 4.5 5 6.3 3.2 10.2l2.8 1.3 1-2.1V19.5h10V9.4l1 2.1 2.8-1.3L19 6.3l-3.5-1.8a3.8 3.8 0 0 1-7 0Z" />
                      </svg>
                      <select
                        value={product}
                        onChange={(e) => handleProductChange(e.target.value)}
                        className="w-full appearance-none bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.2] rounded-xl pl-10 pr-10 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        {PRODUCT_OPTIONS.map((item) => (
                          <option key={item.name} value={item.name} className="bg-[#18181B]">
                            {item.name}
                          </option>
                        ))}
                      </select>
                      <svg
                        className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

                  <div>
                    <label className="flex items-center gap-1.5 text-[12.5px] text-zinc-300 mb-2">
                      <span>Quantity *</span>
                      <span className="w-1.5 h-1.5 rounded-full border border-zinc-500 inline-block" />
                    </label>
                    <div className="flex items-center bg-[#1B1B1E] border border-white/[0.08] focus-within:border-white/[0.2] rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(50, Number(q || 0) - 50))}
                        className="px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer text-sm"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        required
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
                        className="flex-1 bg-transparent text-center text-[13.5px] font-medium text-white outline-none py-2.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Number(q || 0) + 50)}
                        className="px-4 py-2.5 text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer text-sm"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Row 2: Fabric Composition + GSM + Sizes Required */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-[12.5px] text-zinc-300 mb-2">
                      Fabric Composition
                    </label>
                    <div className="relative">
                      <select
                        value={fabric}
                        onChange={(e) => setFabric(e.target.value)}
                        className="w-full appearance-none bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.2] rounded-xl pl-3.5 pr-10 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        {FABRIC_OPTIONS.map((fab) => (
                          <option key={fab} value={fab} className="bg-[#18181B]">
                            {fab}
                          </option>
                        ))}
                      </select>
                      <svg
                        className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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

                  <div className="md:col-span-3">
                    <label className="block text-[12.5px] text-zinc-300 mb-2">
                      GSM (Optional)
                    </label>
                    <div className="flex items-center bg-[#1B1B1E] border border-white/[0.08] focus-within:border-white/[0.2] rounded-xl px-3.5 py-2.5">
                      <input
                        type="number"
                        min="80"
                        max="600"
                        value={gsm}
                        onChange={(e) => setGsm(e.target.value)}
                        placeholder="180"
                        className="w-full bg-transparent text-[13px] text-zinc-100 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <span className="text-[12.5px] text-zinc-400 ml-2 shrink-0">gsm</span>
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[12.5px] text-zinc-300 mb-2">
                      Sizes Required
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {SIZE_OPTIONS.map((size) => {
                        const selected = selectedSizes.includes(size)
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSize(size)}
                            className={`w-9 h-9 rounded-full text-[12px] font-medium flex items-center justify-center transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#26262B] text-white border-[1.5px] border-white shadow-sm'
                                : 'bg-[#1B1B1E] text-zinc-400 border border-white/[0.1] hover:border-white/[0.25] hover:text-zinc-200'
                            }`}
                          >
                            {size}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 3: Colors + Printing / Customization */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <div>
                    <label className="block text-[12.5px] text-zinc-300 mb-2.5">Colors</label>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {colors.map((swatch) => {
                        const isSelected = selectedColorCodes.includes(swatch.hex)
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            title={`${swatch.name} (${swatch.hex})`}
                            onClick={() => toggleColor(swatch.hex)}
                            className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                              isSelected
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-[#151517] scale-105'
                                : 'ring-1 ring-white/15 hover:scale-105'
                            }`}
                            style={{ backgroundColor: swatch.hex }}
                            aria-label={`Select color ${swatch.name}`}
                          />
                        )
                      })}

                      <div className="relative" ref={colorPickerRef}>
                        <button
                          type="button"
                          onClick={() => setCustomColorOpen((p) => !p)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1B1B1E] hover:bg-[#242429] border border-white/[0.12] text-[12px] text-zinc-200 transition-colors cursor-pointer"
                        >
                          <span>+ Add</span>
                        </button>

                        {customColorOpen && (
                          <div className="absolute left-0 top-9 z-30">
                            <ColorWheelPicker
                              initialHex={lastPickedHex}
                              onAdd={handleAddCustomColor}
                              onClose={() => setCustomColorOpen(false)}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedColorCodes.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {selectedColorCodes.map((code) => (
                          <span
                            key={code}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#1B1B1E] border border-white/[0.08] text-[11px] font-mono text-zinc-300"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-white/20"
                              style={{ backgroundColor: code }}
                            />
                            <span>{code}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12.5px] text-zinc-300 mb-2">
                      Printing / Customization
                    </label>
                    <div className="relative">
                      <select
                        value={customization}
                        onChange={(e) => setCustomization(e.target.value)}
                        className="w-full appearance-none bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.2] rounded-xl pl-3.5 pr-10 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors cursor-pointer"
                      >
                        {CUSTOMIZATION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#18181B]">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <svg
                        className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                </div>

                {/* Row 4: Proposed Delivery Date + Additional Requirements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <div>
                    <label className="flex items-center gap-1.5 text-[12.5px] text-zinc-300 mb-2">
                      <span>Proposed Delivery Date *</span>
                      <span className="w-1.5 h-1.5 rounded-full border border-zinc-500 inline-block" />
                    </label>
                    <div
                      onClick={() => dateInputRef.current?.showPicker?.()}
                      className="relative flex items-center justify-between bg-[#1B1B1E] border border-white/[0.08] hover:border-white/[0.16] rounded-xl px-3.5 py-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <svg className="w-4 h-4 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M8 2v4M16 2v4M3 10h18" />
                        </svg>
                        <span className="text-[13px] text-zinc-100">
                          {formatDisplayDate(deliveryDate)}
                        </span>
                      </div>

                      <svg className="w-4 h-4 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M8 2v4M16 2v4M3 10h18" />
                      </svg>

                      <input
                        ref={dateInputRef}
                        type="date"
                        required
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        aria-label="Proposed Delivery Date"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] text-zinc-300 mb-2">
                      Additional Requirements (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any special instructions..."
                      className="w-full bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.2] rounded-xl px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors resize-y min-h-[78px]"
                    />
                  </div>
                </div>

                {/* Row 5: Upload Reference */}
                <div>
                  <label className="block text-[12.5px] text-zinc-300 mb-2">
                    Upload Reference (Optional)
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                      handleFilesAdded(e.dataTransfer.files)
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-xl border border-dashed py-6 px-4 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'border-white/40 bg-white/[0.04]'
                        : 'border-white/[0.14] bg-[#131315] hover:border-white/[0.25]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="hidden"
                      onChange={(e) => handleFilesAdded(e.target.files)}
                    />
                    <svg
                      className="w-6 h-6 text-zinc-300 mx-auto mb-2"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 16.5A4.5 4.5 0 0 0 17.5 8h-1.1A6 6 0 0 0 5 10.5c0 .3 0 .6.1.9A4 4 0 0 0 6 19h3" />
                      <path d="M12 12v8M9 15l3-3 3 3" />
                    </svg>
                    <p className="text-[13px] text-zinc-300">
                      Drag &amp; drop files here or click to upload
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Supports: JPG, PNG, PDF (Max 10MB)
                    </p>
                  </div>

                  {uploadedFiles.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {uploadedFiles.map((file) => (
                        <span
                          key={file.id}
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#1B1B1E] border border-white/[0.09] text-xs text-zinc-300"
                        >
                          <span className="truncate max-w-[180px]">{file.name}</span>
                          <span className="text-zinc-500">{file.sizeKb}KB</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedFiles((prev) => prev.filter((f) => f.id !== file.id))
                            }
                            className="text-zinc-400 hover:text-white cursor-pointer"
                            aria-label={`Remove ${file.name}`}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-[13px] font-semibold transition-colors cursor-pointer shadow-lg"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                    <span>Submit Query →</span>
                  </button>

                  
                </div>
              </form>

              {/* Right Column: How It Works & Need Help */}
              <div className="xl:col-span-4 space-y-5">
                {/* How It Works Card */}
                <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5">
                  <div className="flex items-center gap-2.5 mb-5">
                    <svg className="w-[18px] h-[18px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
                    </svg>
                    <h2 className="text-[15.5px] font-semibold text-white">How It Works?</h2>
                  </div>

                  <div className="relative space-y-5">
                    <div className="absolute left-[11px] top-3 bottom-6 w-px bg-white/[0.12]" />
                    {HOW_IT_WORKS_STEPS.map((item) => (
                      <div key={item.step} className="relative flex items-start gap-3.5">
                        <div className="w-6 h-6 rounded-full bg-[#242428] border border-white/[0.12] text-[11px] font-semibold text-zinc-200 flex items-center justify-center shrink-0 z-10 mt-0.5">
                          {item.step}
                        </div>
                        <div>
                          <div className="text-[13.5px] font-semibold text-white">
                            {item.title}
                          </div>
                          <p className="text-[12px] text-zinc-400 mt-0.5 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Need Help Card */}
                <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 relative overflow-hidden min-h-[170px] flex flex-col justify-between">
                  <HelpTshirtGraphic />
                  <div className="relative z-10 max-w-[225px]">
                    <div className="flex items-center gap-2.5">
                      <svg className="w-[18px] h-[18px] text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
                        <rect x="2" y="13" width="4" height="6" rx="1.5" />
                        <rect x="18" y="13" width="4" height="6" rx="1.5" />
                        <path d="M18 19a3 3 0 0 1-3 3h-3" />
                      </svg>
                      <h2 className="text-[15.5px] font-semibold text-white">Need Help?</h2>
                    </div>
                    <p className="text-[12.5px] text-zinc-400 mt-2 leading-relaxed">
                      Our team is here to assist you with your manufacturing needs.
                    </p>
                  </div>

                  <div className="relative z-10 mt-5">
                    <button
                      type="button"
                      onClick={() => setToastMsg('Support dialog preview (frontend only).')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#222226] hover:bg-[#2B2B30] border border-white/[0.1] text-[12.5px] font-medium text-zinc-200 transition-colors cursor-pointer"
                    >
                      <span>Contact Support →</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Subtle Frontend Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#5ef772] border border-white/[0.12] px-4 py-2.5 text-xs text-black-200 shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  )
}

export default Query
