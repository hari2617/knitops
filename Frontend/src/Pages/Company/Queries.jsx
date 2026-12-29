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

const FILTER_TABS = [
  { value: 'ALL', label: 'All Queries' },
  { value: 'QUERY_SENT', label: 'Pending' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'QUOTATION_RECEIVED', label: 'Quotation Sent' },
  { value: 'CLOSED', label: 'Closed' },
]

// Simulated resource & contractor availability snapshot (frontend preview; backend will compute from DB)
const INITIAL_QUERIES = [
  {
    id: 'qry-1',
    queryCode: 'QRY-2026-1045',
    customerName: 'Acme Textiles Pvt Ltd',
    location: 'Karnataka, India',
    productName: 'Cotton T-Shirt',
    quantity: 5000,
    fabricComposition: '100% Cotton',
    gsm: 180,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Navy Blue'],
    customization: 'Logo Print',
    proposedDeliveryDate: '2026-01-30',
    submittedAt: '2025-12-26',
    additionalRequirements:
      'Please provide the best quotation for 5,000 pcs with logo print.\nNeed delivery by Jan 30, 2026.',
    status: 'QUOTATION_RECEIVED',
    feasibilityCheck: {
      canFulfill: true,
      resourceStatus: 'All required cotton yarn & dye stock available (3,200 kg available / 1,450 kg required).',
      contractorStatus: '2 contractors available (combined capacity 450 pcs/day).',
      suggestedDeliveryDate: '2026-01-28',
      reason: 'Based on current resource stock and contractor capacity, we can complete this order by the requested date.',
    },
    quotation: {
      expectedDeliveryDate: '2026-01-28',
      quotedUnitPrice: 450,
      totalQuotedPrice: 2250000,
      companyRemarks:
        'We are pleased to offer the above quotation. Looking forward to your confirmation.',
    },
  },
  {
    id: 'qry-2',
    queryCode: 'QRY-2026-1044',
    customerName: 'Fashion Hub',
    location: 'Tamil Nadu, India',
    productName: 'Polo T-Shirt',
    quantity: 2000,
    fabricComposition: '100% Cotton Piqué',
    gsm: 220,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Navy Blue', 'Black'],
    customization: 'Chest Embroidery',
    proposedDeliveryDate: '2026-02-05',
    submittedAt: '2025-12-25',
    additionalRequirements:
      'Collar tipping in white. Individual polybag packaging required.',
    status: 'UNDER_REVIEW',
    feasibilityCheck: {
      canFulfill: true,
      resourceStatus: 'Cotton Piqué fabric and embroidery thread in stock (1,800 m available / 1,200 m required).',
      contractorStatus: 'Suresh Textiles available (200 pcs/day, needs ~10 production days).',
      suggestedDeliveryDate: '2026-02-02',
      reason: 'Based on current resource stock and contractor capacity, we can complete this order before the requested date.',
    },
    quotation: null,
  },
  {
    id: 'qry-3',
    queryCode: 'QRY-2026-1043',
    customerName: 'Global Knitwear Co',
    location: 'Gujarat, India',
    productName: 'Hoodie',
    quantity: 3000,
    fabricComposition: 'Cotton Fleece Blend',
    gsm: 320,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Charcoal', 'Burgundy'],
    customization: 'Puff Print + Woven Label',
    proposedDeliveryDate: '2026-01-04',
    submittedAt: '2025-12-24',
    additionalRequirements:
      'Urgent winter batch requirement. Heavy 320 GSM brushed fleece needed.',
    status: 'QUERY_SENT',
    feasibilityCheck: {
      canFulfill: false,
      resourceStatus: '320 GSM Fleece stock short by 450 kg (1,100 kg available / 1,550 kg required).',
      contractorStatus: 'Available contractor capacity is 180 pcs/day (requires ~17 production days, exceeds requested Jan 04 date).',
      suggestedDeliveryDate: '2026-01-16',
      reason: 'We cannot complete 3,000 pcs by Jan 04, 2026 due to fleece stock deficit and contractor line capacity. Earliest feasible delivery is Jan 16, 2026.',
    },
    quotation: null,
  },
  {
    id: 'qry-4',
    queryCode: 'QRY-2026-1042',
    customerName: 'Urban Styles',
    location: 'Maharashtra, India',
    productName: 'Crew Neck Sweatshirt',
    quantity: 1500,
    fabricComposition: 'Cotton Blend',
    gsm: 280,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Heather Grey', 'Black'],
    customization: 'None',
    proposedDeliveryDate: '2026-01-22',
    submittedAt: '2025-12-22',
    additionalRequirements: 'Pre-shrunk wash finish requested.',
    status: 'QUOTATION_ACCEPTED',
    feasibilityCheck: {
      canFulfill: true,
      resourceStatus: 'French Terry stock & ribbed trims available.',
      contractorStatus: 'Ramesh Kumar assigned (250 pcs/day capacity).',
      suggestedDeliveryDate: '2026-01-20',
      reason: 'Based on current resource stock and contractor capacity, we can complete this order by the requested date.',
    },
    quotation: {
      expectedDeliveryDate: '2026-01-20',
      quotedUnitPrice: 720,
      totalQuotedPrice: 1080000,
      companyRemarks: 'Confirmed with pre-shrunk enzyme wash.',
    },
  },
  {
    id: 'qry-5',
    queryCode: 'QRY-2026-1041',
    customerName: 'WearWell Fabrics',
    location: 'Delhi, India',
    productName: 'Custom Knitwear',
    quantity: 1000,
    fabricComposition: 'Organic Cotton',
    gsm: 240,
    sizes: ['S', 'M', 'L'],
    colors: ['Olive', 'Sand'],
    customization: 'Custom Neck Tape',
    proposedDeliveryDate: '2026-01-02',
    submittedAt: '2025-12-20',
    additionalRequirements: 'GOTS certified organic yarn required with custom woven neck tape.',
    status: 'QUERY_SENT',
    feasibilityCheck: {
      canFulfill: false,
      resourceStatus: 'Organic cotton yarn shipment arrives in 5 days; current stock insufficient.',
      contractorStatus: 'Karthik Garments booked until Jan 03, 2026.',
      suggestedDeliveryDate: '2026-01-14',
      reason: 'We cannot meet the Jan 02, 2026 delivery date because organic yarn replenishment and contractor slots open after Jan 03, 2026.',
    },
    quotation: null,
  },
]

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getStatusBadge(status) {
  switch (status) {
    case 'QUOTATION_RECEIVED':
      return 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'
    case 'UNDER_REVIEW':
      return 'bg-amber-500/20 text-amber-300 border-amber-400/30'
    case 'QUOTATION_ACCEPTED':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
    case 'QUOTATION_REJECTED':
      return 'bg-rose-500/20 text-rose-300 border-rose-400/30'
    case 'QUERY_SENT':
    default:
      return 'bg-violet-500/20 text-violet-300 border-violet-400/30'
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H9l-4.5 3.5V5.5Z"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 8.5h7M8.5 12h4.5"
            stroke={active ? '#232327' : stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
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
        <linearGradient id="coQryFabricBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1C20" />
          <stop offset="50%" stopColor="#28292F" />
          <stop offset="100%" stopColor="#141417" />
        </linearGradient>
        <linearGradient id="coQryFabricFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#555761" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2D2E35" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#141417" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="coQryFabricFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect width="220" height="88" fill="url(#coQryFabricBg)" />
      <path d="M-10 22 C45 5, 115 48, 230 12 L230 88 L-10 88 Z" fill="url(#coQryFabricFold)" />
      <path d="M-10 52 C60 22, 140 62, 230 34" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
      <path d="M-10 68 C75 40, 155 72, 230 48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <rect width="220" height="88" fill="url(#coQryFabricFade)" />
    </svg>
  )
}

function MiniSparkline({ points, color, id }) {
  const width = 62
  const height = 24
  const max = Math.max(...points)
  const min = Math.min(...points)
  const range = max - min || 1

  const coords = points.map((v, i) => ({
    x: (i / (points.length - 1)) * (width - 4) + 2,
    y: height - ((v - min) / range) * (height - 6) - 3,
  }))

  const pathD = coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[idx - 1]
    const cx = (prev.x + pt.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`
  }, '')

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible shrink-0">
      <defs>
        <linearGradient id={`qry-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#qry-spark-${id})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

const CompanyQueries = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [queries, setQueries] = useState(INITIAL_QUERIES)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [customerSearch, setCustomerSearch] = useState('')
  const [selectedQueryId, setSelectedQueryId] = useState(null)

  const [analysedById, setAnalysedById] = useState({})
  const [quoteForm, setQuoteForm] = useState({
    expectedDeliveryDate: '',
    quotedUnitPrice: '',
    companyRemarks: '',
  })
  const [formError, setFormError] = useState('')

  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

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
    const timer = setTimeout(() => setToastMsg(''), 3200)
    return () => clearTimeout(timer)
  }, [toastMsg])

  const selectedQuery = useMemo(
    () => queries.find((q) => q.id === selectedQueryId) || null,
    [queries, selectedQueryId]
  )

  const stats = useMemo(() => {
    const total = queries.length
    const pendingReview = queries.filter(
      (q) => q.status === 'QUERY_SENT' || q.status === 'UNDER_REVIEW'
    ).length
    const quotationsSent = queries.filter(
      (q) => q.status === 'QUOTATION_RECEIVED' || q.status === 'QUOTATION_ACCEPTED'
    ).length
    return { total, pendingReview, quotationsSent }
  }, [queries])

  const filteredQueries = useMemo(() => {
    const globalQ = searchQuery.trim().toLowerCase()
    const custQ = customerSearch.trim().toLowerCase()

    return queries.filter((q) => {
      let statusMatch = true
      if (statusFilter === 'CLOSED') {
        statusMatch =
          q.status === 'QUOTATION_ACCEPTED' || q.status === 'QUOTATION_REJECTED'
      } else if (statusFilter !== 'ALL') {
        statusMatch = q.status === statusFilter
      }

      const globalMatch =
        !globalQ ||
        q.customerName.toLowerCase().includes(globalQ) ||
        q.productName.toLowerCase().includes(globalQ) ||
        q.queryCode.toLowerCase().includes(globalQ) ||
        q.location.toLowerCase().includes(globalQ)

      const customerMatch =
        !custQ ||
        q.customerName.toLowerCase().includes(custQ) ||
        q.location.toLowerCase().includes(custQ)

      return statusMatch && globalMatch && customerMatch
    })
  }, [queries, statusFilter, searchQuery, customerSearch])

  const handleOpenQueryDetail = (query) => {
    setSelectedQueryId(query.id)
    setFormError('')
    setQuoteForm({
      expectedDeliveryDate:
        query.quotation?.expectedDeliveryDate || query.proposedDeliveryDate || '',
      quotedUnitPrice:
        query.quotation?.quotedUnitPrice != null
          ? String(query.quotation.quotedUnitPrice)
          : '',
      companyRemarks:
        query.quotation?.companyRemarks ||
        'We are pleased to offer the above quotation. Looking forward to your confirmation.',
    })
  }

  const handleRunAnalysis = () => {
    if (!selectedQuery) return
    const check = selectedQuery.feasibilityCheck
    setAnalysedById((prev) => ({
      ...prev,
      [selectedQuery.id]: check,
    }))

    if (check?.suggestedDeliveryDate && !selectedQuery.quotation) {
      setQuoteForm((prev) => ({
        ...prev,
        expectedDeliveryDate: check.suggestedDeliveryDate,
        companyRemarks: check.canFulfill
          ? 'We are pleased to offer the above quotation. Looking forward to your confirmation.'
          : `Due to current resource & contractor schedule, earliest delivery is ${formatDate(
              check.suggestedDeliveryDate
            )}.`,
      }))
    }

    setToastMsg(
      check?.canFulfill
        ? 'Analysis complete: Resources & contractor capacity available.'
        : 'Analysis complete: Cannot meet requested date with current capacity.'
    )
  }

  const totalQuotedPrice = useMemo(() => {
    if (!selectedQuery) return 0
    const unit = Number(quoteForm.quotedUnitPrice)
    if (!Number.isFinite(unit) || unit <= 0) return 0
    return Math.round(unit * selectedQuery.quantity * 100) / 100
  }, [quoteForm.quotedUnitPrice, selectedQuery])

  const handleSendQuotation = (e) => {
    e.preventDefault()
    if (!selectedQuery) return
    setFormError('')

    const unitPrice = Number(quoteForm.quotedUnitPrice)
    if (!quoteForm.expectedDeliveryDate) {
      setFormError('Please select an Expected Delivery Date.')
      return
    }
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      setFormError('Please enter a valid Quoted Unit Price greater than 0.')
      return
    }

    const total = Math.round(unitPrice * selectedQuery.quantity * 100) / 100
    const remarks = quoteForm.companyRemarks.trim()

    setQueries((prev) =>
      prev.map((q) =>
        q.id === selectedQuery.id
          ? {
              ...q,
              status: 'QUOTATION_RECEIVED',
              quotation: {
                expectedDeliveryDate: quoteForm.expectedDeliveryDate,
                quotedUnitPrice: unitPrice,
                totalQuotedPrice: total,
                companyRemarks: remarks,
              },
            }
          : q
      )
    )

    setToastMsg(`Quotation sent to ${selectedQuery.customerName} (frontend preview).`)
  }

  const activeAnalysis = selectedQuery ? analysedById[selectedQuery.id] || null : null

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
                placeholder="Search queries..."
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
                    {stats.pendingReview} customer queries awaiting feasibility check &amp; quotation.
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
          {selectedQuery ? (
            /* Detailed Query + Analyse Feasibility + Send Quotation View */
            <div className="max-w-[960px] mx-auto space-y-5">
              <button
                type="button"
                onClick={() => setSelectedQueryId(null)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#18181B] hover:bg-[#222227] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span>←</span>
                <span>Back to Queries</span>
              </button>

              {/* Customer Summary Banner */}
              <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-indigo-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                      <path d="M9 9v.01M9 12v.01M9 15v.01M15 13v.01M15 16v.01" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-[20px] font-semibold text-white leading-tight">
                      {selectedQuery.customerName}
                    </h1>
                    <div className="flex items-center gap-2 text-[12.5px] text-zinc-400 mt-1">
                      <svg className="w-3.5 h-3.5 text-indigo-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                      </svg>
                      <span>{selectedQuery.location}</span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-zinc-400">{selectedQuery.queryCode}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-1.5">
                  <span
                    className={`inline-block px-3 py-1 rounded-full border text-[11px] font-semibold tracking-wide ${getStatusBadge(
                      selectedQuery.status
                    )}`}
                  >
                    {selectedQuery.status}
                  </span>
                  <span className="text-[12px] text-zinc-400">
                    Received on {formatDate(selectedQuery.submittedAt)}
                  </span>
                </div>
              </div>

              {/* Query Details + Customer Notes */}
              <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 3v5h5" />
                      <path d="M9 13h6M9 17h4" />
                    </svg>
                    <h2 className="text-[15px] font-semibold text-white">Query Details</h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunAnalysis}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-[12.5px] font-semibold transition-colors cursor-pointer shadow-sm"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                    <span>{activeAnalysis ? 'Re-run Analyse' : 'Analyse'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-[13px]">
                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Product</span>
                    <span className="font-medium text-white">{selectedQuery.productName}</span>
                  </div>
                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Sizes</span>
                    <span className="font-medium text-white">
                      {selectedQuery.sizes.join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Quantity</span>
                    <span className="font-medium text-white">
                      {Number(selectedQuery.quantity).toLocaleString('en-IN')} pcs
                    </span>
                  </div>
                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Colors</span>
                    <span className="font-medium text-white">
                      {selectedQuery.colors.join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Fabric</span>
                    <span className="font-medium text-white">
                      {selectedQuery.fabricComposition}
                    </span>
                  </div>
                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Customization</span>
                    <span className="font-medium text-white">{selectedQuery.customization}</span>
                  </div>

                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">GSM</span>
                    <span className="font-medium text-white">{selectedQuery.gsm} GSM</span>
                  </div>
                  <div className="flex items-center justify-between md:justify-start gap-4">
                    <span className="text-zinc-400 w-32 shrink-0">Delivery Date</span>
                    <span className="font-medium text-white">
                      {formatDate(selectedQuery.proposedDeliveryDate)}
                    </span>
                  </div>
                </div>

                {/* Customer Notes */}
                <div className="pt-2 border-t border-white/[0.06] space-y-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-medium text-zinc-200">
                    <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H9l-4.5 3.5V5.5Z" />
                    </svg>
                    <span>Customer Notes</span>
                  </div>
                  <div className="rounded-xl bg-[#111114] border border-white/[0.06] px-4 py-3 text-[12.5px] text-zinc-300 whitespace-pre-line leading-relaxed">
                    {selectedQuery.additionalRequirements || 'No additional notes provided.'}
                  </div>
                </div>
              </section>

              {/* Resource & Contractor Feasibility Analysis Card */}
              {activeAnalysis ? (
                <section
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                    activeAnalysis.canFulfill
                      ? 'bg-emerald-950/35 border-emerald-500/35'
                      : 'bg-rose-950/35 border-rose-500/35'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        activeAnalysis.canFulfill
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {activeAnalysis.canFulfill ? (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <h3
                        className={`text-[15px] font-semibold ${
                          activeAnalysis.canFulfill ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        Stock &amp; Contractor Analysis
                      </h3>
                      <p className="text-[13px] text-zinc-200 leading-relaxed">
                        {activeAnalysis.reason}
                      </p>
                      <div className="text-[12px] text-zinc-300/90 space-y-0.5 pt-1">
                        <div>• {activeAnalysis.resourceStatus}</div>
                        <div>• {activeAnalysis.contractorStatus}</div>
                      </div>
                      <div className="flex items-center gap-2 text-[12.5px] text-zinc-200 pt-1">
                        <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M8 2v4M16 2v4M3 10h18" />
                        </svg>
                        <span>
                          Suggested Delivery:{' '}
                          <strong className="text-white">
                            {formatDate(activeAnalysis.suggestedDeliveryDate)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`self-start shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-semibold border ${
                      activeAnalysis.canFulfill
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35'
                        : 'bg-rose-500/20 text-rose-200 border-rose-400/35'
                    }`}
                  >
                    <span>{activeAnalysis.canFulfill ? '✓ Deliverable' : '✕ Not Deliverable on Time'}</span>
                  </span>
                </section>
              ) : (
                <section className="rounded-2xl bg-[#151517] border border-dashed border-white/[0.14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-white">
                      Stock &amp; Contractor Feasibility Check
                    </h3>
                    <p className="text-[12.5px] text-zinc-400 mt-0.5">
                      Click <strong className="text-zinc-200">Analyse</strong> to verify whether required resources and contractor capacity can fulfill {Number(selectedQuery.quantity).toLocaleString('en-IN')} pcs by {formatDate(selectedQuery.proposedDeliveryDate)}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunAnalysis}
                    className="self-start sm:self-auto shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
                  >
                    <span>Analyse</span>
                  </button>
                </section>
              )}

              {/* Send Quotation Form */}
              <form
                onSubmit={handleSendQuotation}
                className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                  <h2 className="text-[15px] font-semibold text-white">Send Quotation</h2>
                </div>

                {formError && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-2.5 text-xs text-rose-300">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
                      Expected Delivery Date
                    </label>
                    <input
                      type="date"
                      value={quoteForm.expectedDeliveryDate}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({
                          ...prev,
                          expectedDeliveryDate: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 outline-none transition-colors [color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
                      Quoted Unit Price (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={quoteForm.quotedUnitPrice}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({
                          ...prev,
                          quotedUnitPrice: e.target.value,
                        }))
                      }
                      placeholder="e.g. 450"
                      className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
                      Total Quoted Price (₹)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={
                        totalQuotedPrice > 0
                          ? totalQuotedPrice.toLocaleString('en-IN')
                          : '—'
                      }
                      className="w-full rounded-xl bg-[#141418] border border-white/[0.07] px-3.5 py-2.5 text-[13px] font-semibold text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-zinc-300 mb-1.5">
                    Company Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={quoteForm.companyRemarks}
                    onChange={(e) =>
                      setQuoteForm((prev) => ({ ...prev, companyRemarks: e.target.value }))
                    }
                    placeholder="Enter remarks regarding pricing, resource availability, or delivery timeline..."
                    className="w-full rounded-xl bg-[#1A1A1E] border border-white/[0.09] focus:border-white/[0.24] px-3.5 py-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedQueryId(null)}
                    className="px-5 py-2 rounded-xl bg-[#1E1E22] hover:bg-[#26262C] border border-white/[0.1] text-[13px] font-medium text-zinc-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-[#111113] text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                    <span>Send Quotation</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Customer Queries List View */
            <div className="space-y-5">
              {/* Page Header */}
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-white/[0.08] flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9A2.5 2.5 0 0 1 17.5 17H9l-4.5 3.5V5.5Z" />
                    <path d="M8.5 8.5h7M8.5 12h4.5" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
                    Customer Queries
                  </h1>
                  <p className="text-[13px] text-zinc-400 mt-0.5">
                    View and analyse customer RFQs and send quotations
                  </p>
                </div>
              </div>

              {/* 3 KPI Summary Cards */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/25 flex items-center justify-center text-teal-300 shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="6" y="4" width="12" height="16" rx="2" />
                        <path d="M9 4V3h6v1M9 10h6M9 14h4" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-[12px] text-zinc-400">Total Queries</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-[22px] font-semibold text-white tabular-nums">
                          {stats.total}
                        </span>
                        <span className="text-[11.5px] font-medium text-emerald-400">
                          ↑ Live
                        </span>
                      </div>
                    </div>
                  </div>
                  <MiniSparkline points={[2, 3, 2, 4, 3, 5]} color="#34D399" id="tot" />
                </div>

                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300 shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="12" r="8.5" />
                        <path d="M12 7.5V12l3 2" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-[12px] text-zinc-400">Pending Review</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-[22px] font-semibold text-white tabular-nums">
                          {stats.pendingReview}
                        </span>
                        <span className="text-[11.5px] font-medium text-indigo-300">
                          Awaiting quote
                        </span>
                      </div>
                    </div>
                  </div>
                  <MiniSparkline points={[3, 2, 4, 3, 3, 3]} color="#818CF8" id="pend" />
                </div>

                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300 shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m22 2-7 20-4-9-9-4Z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-[12px] text-zinc-400">Quotations Sent</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-[22px] font-semibold text-white tabular-nums">
                          {stats.quotationsSent}
                        </span>
                        <span className="text-[11.5px] font-medium text-emerald-400">
                          Responded
                        </span>
                      </div>
                    </div>
                  </div>
                  <MiniSparkline points={[1, 2, 2, 3, 3, 4]} color="#A78BFA" id="sent" />
                </div>
              </section>

              {/* Filter Tabs + Customer Search */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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

                <div className="w-full md:w-[230px]">
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by customer..."
                    className="w-full rounded-xl bg-[#161618] border border-white/[0.08] focus:border-white/[0.2] px-3.5 py-1.5 text-[12.5px] text-zinc-200 placeholder:text-zinc-500 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Queries List */}
              <section className="space-y-3">
                {filteredQueries.length === 0 ? (
                  <div className="rounded-2xl bg-[#151517] border border-white/[0.07] py-14 px-6 text-center">
                    <p className="text-sm text-zinc-300 font-medium">
                      No matching customer queries found
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('ALL')
                        setSearchQuery('')
                        setCustomerSearch('')
                      }}
                      className="mt-3 px-4 py-1.5 rounded-lg bg-[#222227] text-xs text-zinc-200 hover:text-white cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredQueries.map((query) => (
                    <article
                      key={query.id}
                      onClick={() => handleOpenQueryDetail(query)}
                      className="rounded-2xl bg-[#151517] hover:bg-[#19191D] border border-white/[0.07] hover:border-white/[0.16] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
                          <svg className="w-5 h-5 text-indigo-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
                            <path d="M9 9v.01M9 12v.01M9 15v.01M15 13v.01M15 16v.01" />
                          </svg>
                        </div>

                        <div className="min-w-0">
                          <h2 className="text-[15px] font-semibold text-white truncate">
                            {query.customerName}
                          </h2>
                          <div className="text-[12px] text-zinc-400 truncate mt-0.5">
                            {query.location}
                          </div>
                          <div className="flex items-center gap-1.5 text-[12px] text-zinc-300 mt-1">
                            <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                              <path d="M6 8h12l1 12H5L6 8Z" />
                              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                            </svg>
                            <span>
                              {query.productName} ·{' '}
                              {Number(query.quantity).toLocaleString('en-IN')} pcs
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full border text-[11px] font-semibold tracking-wide ${getStatusBadge(
                            query.status
                          )}`}
                        >
                          {query.status}
                        </span>

                        <div className="flex items-center gap-2 text-[12.5px] text-zinc-300 whitespace-nowrap">
                          <svg className="w-4 h-4 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="4" width="18" height="17" rx="2" />
                            <path d="M8 2v4M16 2v4M3 10h18" />
                          </svg>
                          <span>{formatDate(query.submittedAt)}</span>
                        </div>

                        <svg
                          className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 transition-colors"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </div>
                    </article>
                  ))
                )}
              </section>
            </div>
          )}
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

export default CompanyQueries
