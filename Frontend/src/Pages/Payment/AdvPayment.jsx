import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import PolicySidebarLinks from '../About/PolicySidebarLinks'


const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/customer/dashboard' },
  { id: 'catalog', label: 'Product Catalog', path: '/customer/product-catalog' },
  { id: 'submit-query', label: 'Submit Query', path: '/customer/submit-query' },
  { id: 'my-queries', label: 'My Queries', path: '/customer/my-queries' },
  { id: 'quotations', label: 'Quotations', path: '/customer/quotations' },
  { id: 'my-orders', label: 'My Orders', path: '/customer/my-orders' },
]

const PAYMENT_METHODS = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'Pay through your bank',
  },
]

function formatINR(amount) {
  const num = Number(amount)
  if (Number.isNaN(num)) return '₹0'
  return `₹${num.toLocaleString('en-IN')}`
}

function formatDeliveryDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleDateString('en-US', {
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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="M12 12v9M12 12l8-4.5M12 12 4 7.5" />
        </svg>
      )
  }
}

function GarmentThumb() {
  return (
    <div className="w-[68px] h-[68px] rounded-xl bg-[#D4D4D8] border border-white/20 flex items-center justify-center shrink-0">
      <svg className="w-11 h-11" viewBox="0 0 24 24" fill="none">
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
}

function PaymentLeftGraphic({ id }) {
  if (id === 'upi') {
    return (
      <div className="w-14 flex items-center justify-center shrink-0">
        <span className="text-[15px] font-bold tracking-tight text-zinc-200 flex items-center gap-0.5">
          <span>UPI</span>
          <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7L8 5Z" />
          </svg>
        </span>
      </div>
    )
  }
  if (id === 'card') {
    return (
      <div className="w-14 flex items-center justify-center shrink-0">
        <div className="w-9 h-6 rounded-[5px] bg-sky-500/80 border border-sky-300/30 flex flex-col justify-between p-1">
          <div className="w-full h-1 bg-sky-200/40 rounded-sm" />
          <div className="w-3 h-1 bg-white/60 rounded-sm" />
        </div>
      </div>
    )
  }
  return (
    <div className="w-14 flex items-center justify-center shrink-0">
      <svg className="w-7 h-7 text-zinc-300" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3 2 8v2h20V8L12 3Zm-7 9v6H3v2h18v-2h-2v-6h-2v6h-4v-6h-2v6H7v-6H5Z" />
      </svg>
    </div>
  )
}

function PaymentRightBadges({ id }) {
  if (id === 'upi') {
    return (
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        {/* GPay-style badge */}
        <span className="w-7 h-7 rounded-lg bg-[#202025] border border-white/[0.08] flex items-center justify-center">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
            <path d="M12 4l6 6-6 6-6-6 6-6Z" fill="#4285F4" />
            <path d="M12 10l6 6-6 4-6-4 6-6Z" fill="#34A853" />
          </svg>
        </span>
        {/* PhonePe-style badge */}
        <span className="w-7 h-7 rounded-full bg-[#5F259F] text-white text-[12px] font-bold flex items-center justify-center">
          पे
        </span>
        {/* Paytm-style badge */}
        <span className="px-2 py-1 rounded-md bg-[#202025] border border-white/[0.08] text-[10px] font-bold tracking-tight text-sky-300">
          Paytm
        </span>
      </div>
    )
  }
  if (id === 'card') {
    return (
      <div className="hidden sm:flex items-center gap-2.5 shrink-0">
        <span className="text-[12px] font-bold italic tracking-wider text-zinc-200">VISA</span>
        <span className="inline-flex items-center -space-x-1.5">
          <span className="w-4 h-4 rounded-full bg-rose-500/90" />
          <span className="w-4 h-4 rounded-full bg-amber-400/90" />
        </span>
        <span className="text-[11.5px] font-bold tracking-tight text-zinc-200">
          RuPay<span className="text-amber-400">›</span>
        </span>
      </div>
    )
  }
  return (
    <div className="hidden sm:flex items-center shrink-0">
      <svg className="w-6 h-6 text-zinc-400" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3 2 8v2h20V8L12 3Zm-7 9v6H3v2h18v-2h-2v-6h-2v6h-4v-6h-2v6H7v-6H5Z" />
      </svg>
    </div>
  )
}

const AdvPayment = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams()

  const [orderData, setOrderData] = useState(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [fetchError, setFetchError] = useState(id ? '' : 'Missing quotation id.')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('upi')
  const [paying, setPaying] = useState(false)
  const [paymentConfirmed, setPaymentConfirmed] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const totalAmount = Number(orderData?.totalAmount ?? 0)
  const advanceAmount = Number(orderData?.advanceAmount ?? 0)
  const remainingBalance = Number(
    orderData?.remainingBalance ?? Math.max(0, totalAmount - advanceAmount)
  )

  useEffect(() => {
    if (!toastMsg) return undefined
    const timer = setTimeout(() => setToastMsg(''), 3200)
    return () => clearTimeout(timer)
  }, [toastMsg])

  useEffect(() => {
    if (!id) return undefined

    let cancelled = false
    const fetchPreprocess = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/payment/advpreprocess/${id}`,
          { withCredentials: true }
        )
        if (!cancelled) {
          setOrderData(res.data?.data || null)
          setFetchError('')
        }
      } catch (err) {
        if (cancelled) return
        if (err.response?.status === 401) {
          navigate('/login')
          return
        }
        setFetchError(err.response?.data?.message || 'Failed to load quotation payment details.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchPreprocess()
    return () => {
      cancelled = true
    }
  }, [id, navigate])

  const handleProceedToPay = async () => {
    if (!id || paying) return
    if (typeof window === 'undefined' || !window.Razorpay) {
      setToastMsg('Razorpay SDK failed to load. Please refresh the page.')
      return
    }

    setPaying(true)
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/payment/adv`,
        { quotationId: id },
        { withCredentials: true }
      )

      const { orderId, amount, currency, key, customerName, customerPhone } = res.data || {}
      if (!orderId || !key) {
        setToastMsg('Invalid payment order response from server.')
        setPaying(false)
        return
      }

      const options = {
        key,
        amount,
        currency: currency || 'INR',
        name: 'KnitOps',
        description: `30% Advance Payment — ${orderData?.productName || 'Order'}`,
        order_id: orderId,
        prefill: {
          name: customerName || '',
          contact: customerPhone || '',
        },
        notes: {
          quotationId: id,
          preferredMethod: selectedMethod,
        },
        theme: {
          color: '#18181B',
        },
        modal: {
          ondismiss: () => {
            setPaying(false)
            setToastMsg('Payment cancelled.')
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await axios.post(
              `${import.meta.env.VITE_BACKEND_URL}/payment/verify`,
              {
                quotationId: id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            )
            setConfirmedOrder(verifyRes.data?.order || null)
            setPaymentConfirmed(true)
            setToastMsg('Payment verified! Your manufacturing order is confirmed.')
          } catch (verifyErr) {
            console.error(verifyErr)
            setToastMsg(
              verifyErr.response?.data?.message || 'Payment verification failed.'
            )
          } finally {
            setPaying(false)
          }
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (failure) => {
        setPaying(false)
        setToastMsg(failure?.error?.description || 'Payment failed. Please try again.')
      })
      rzp.open()
    } catch (err) {
      console.error(err)
      setPaying(false)
      setToastMsg(
        err.response?.data?.message || 'Unable to initiate payment order.'
      )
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
                    navigate(item.path)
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
              onClick={() => navigate('/customer/my-orders')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#161618] hover:bg-[#1E1E22] border border-white/[0.08] text-[12px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Back to Orders</span>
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
                    {orderData?.queryCode
                      ? `Quotation for ${orderData.queryCode} ready for 30% advance payment.`
                      : 'Complete advance payment to confirm your order.'}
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
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-6 max-w-[1440px] w-full mx-auto">
          {/* Page Heading */}
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-semibold text-white tracking-tight">
              Confirm Your Order
            </h1>
            <p className="text-[13px] text-zinc-400 mt-0.5">
              Your quotation has been accepted. Complete the advance payment to confirm your manufacturing order.
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#151517] border border-white/[0.08] py-16 px-6 text-center">
              <p className="text-sm text-zinc-400">Calculating advance payment details...</p>
            </div>
          ) : fetchError || !orderData ? (
            <div className="rounded-2xl bg-[#151517] border border-white/[0.08] py-14 px-6 text-center space-y-3">
              <p className="text-sm font-medium text-rose-300">
                {fetchError || 'Unable to load payment details.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/customer/quotations')}
                className="px-4 py-2 rounded-xl bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.1] text-xs font-medium text-zinc-200 cursor-pointer"
              >
                ← Back to Quotations
              </button>
            </div>
          ) : (
            <>
          {/* 3-Step Horizontal Progress Indicator */}
          <div className="flex items-center justify-center gap-3 sm:gap-5 py-1 flex-wrap">
            {/* Step 1 */}
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-[#0B0B0D] flex items-center justify-center shrink-0">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <span className="text-[13px] font-medium text-emerald-400">
                1. Quotation Accepted
              </span>
            </div>

            <div className="hidden sm:block w-16 md:w-28 h-px bg-white/[0.15]" />

            {/* Step 2 */}
            <div className="flex items-center gap-2.5">
              {paymentConfirmed ? (
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-[#0B0B0D] flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#27272E] border border-white/[0.3] text-white text-[12px] font-semibold flex items-center justify-center shrink-0">
                  2
                </span>
              )}
              <span
                className={`text-[13px] font-medium ${
                  paymentConfirmed ? 'text-emerald-400' : 'text-white'
                }`}
              >
                Advance Payment
              </span>
            </div>

            <div className="hidden sm:block w-16 md:w-28 h-px bg-white/[0.1]" />

            {/* Step 3 */}
            <div className="flex items-center gap-2.5">
              {paymentConfirmed ? (
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-[#0B0B0D] flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#242429] border border-white/[0.1] text-zinc-400 text-[12px] font-medium flex items-center justify-center shrink-0">
                  3
                </span>
              )}
              <span
                className={`text-[13px] font-medium ${
                  paymentConfirmed ? 'text-emerald-400' : 'text-zinc-500'
                }`}
              >
                Order Confirmed
              </span>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left Column: Order Details + Select Payment Method */}
            <div className="xl:col-span-8 space-y-5">
              {/* Order Details Card */}
              <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5">
                <div className="flex items-center gap-2.5 mb-4">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
                    <path d="M14 3v5h5" />
                    <path d="M9 13h6M9 17h4" />
                  </svg>
                  <h2 className="text-[15.5px] font-semibold text-white">Order Details</h2>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  {/* Product Summary */}
                  <div className="flex items-center gap-4 min-w-[230px]">
                    <GarmentThumb />
                    <div>
                      <div className="text-[15px] font-semibold text-white">
                        {orderData.productName}
                      </div>
                      <div className="text-[12px] text-zinc-400 mt-0.5">
                        {orderData.fabricAndGsm}
                      </div>
                      <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#222227] border border-white/[0.08] text-[11px] text-zinc-300">
                        Category: {orderData.category}
                      </span>
                    </div>
                  </div>

                  {/* Specs Columns */}
                  <div className="grid grid-cols-3 gap-4 flex-1 md:border-l md:border-white/[0.07] md:pl-6">
                    <div>
                      <div className="text-[11.5px] text-zinc-400">Quantity</div>
                      <div className="text-[13.5px] font-semibold text-white mt-1">
                        {orderData.quantityText}
                      </div>
                    </div>

                    <div className="border-l border-white/[0.07] pl-4">
                      <div className="text-[11.5px] text-zinc-400">Expected Delivery</div>
                      <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-white mt-1">
                        <svg className="w-3.5 h-3.5 text-zinc-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="17" rx="2" />
                          <path d="M8 2v4M16 2v4M3 10h18" />
                        </svg>
                        <span>{formatDeliveryDate(orderData.expectedDelivery)}</span>
                      </div>
                    </div>

                    <div className="border-l border-white/[0.07] pl-4">
                      <div className="text-[11.5px] text-zinc-400">Query ID</div>
                      <div className="text-[13.5px] font-semibold text-white mt-1 font-mono truncate">
                        {orderData.queryCode || orderData.quotationId}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Select Payment Method Card */}
              <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 10h18M7 15h4" />
                  </svg>
                  <h2 className="text-[15.5px] font-semibold text-white">
                    Select Payment Method
                  </h2>
                </div>

                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = selectedMethod === method.id
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedMethod(method.id)}
                        className={`w-full text-left rounded-xl px-4 py-3.5 flex items-center justify-between gap-4 transition-all cursor-pointer border ${
                          selected
                            ? 'bg-[#1B1B1F] border-white/[0.55] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                            : 'bg-[#121215] border-white/[0.07] hover:border-white/[0.16]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* Custom Radio Circle */}
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                              selected
                                ? 'border-white bg-white/10'
                                : 'border-zinc-500 bg-transparent'
                            }`}
                          >
                            {selected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-white" />
                            )}
                          </span>

                          <PaymentLeftGraphic id={method.id} />

                          <div className="min-w-0">
                            <div className="text-[14px] font-semibold text-white">
                              {method.title}
                            </div>
                            <div className="text-[12px] text-zinc-400 mt-0.5">
                              {method.subtitle}
                            </div>
                          </div>
                        </div>

                        <PaymentRightBadges id={method.id} />
                      </button>
                    )
                  })}
                </div>

                {/* Note Banner */}
                <div className="rounded-xl bg-[#1A1A1E] border border-white/[0.07] px-4 py-3 flex items-start gap-3">
                  <svg className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z" />
                  </svg>
                  <p className="text-[12px] text-zinc-300 leading-relaxed">
                    Note: Your order will be confirmed only after successful advance payment.
                    <br />
                    The remaining amount must be paid according to the agreed payment terms.
                  </p>
                </div>
              </section>
            </div>

            {/* Right Column: Payment Summary Card */}
            <aside className="xl:col-span-4 rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-4">
              <div className="flex items-center gap-2.5 pb-1 border-b border-white/[0.06]">
                <svg className="w-4 h-4 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="3" width="14" height="18" rx="2" />
                  <path d="M9 8h6M9 12h6M9 16h4" />
                </svg>
                <h2 className="text-[15.5px] font-semibold text-white">Payment Summary</h2>
              </div>

              <div className="space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between px-1 py-1">
                  <span className="text-zinc-300">Total Order Value</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatINR(totalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-white/[0.05] border border-white/[0.09] px-3.5 py-2.5">
                  <span className="font-medium text-zinc-100">Advance Payment</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatINR(advanceAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between px-1 py-1">
                  <span className="text-zinc-300">Remaining Balance</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatINR(remainingBalance)}
                  </span>
                </div>
              </div>

              {/* Pay Now Box */}
              <div className="rounded-xl bg-[#1C1C20] border border-white/[0.08] py-4 px-5 text-center">
                <div className="text-[12.5px] text-zinc-400">Pay Now</div>
                <div className="text-[28px] font-bold text-white tracking-tight mt-0.5 tabular-nums">
                  {formatINR(advanceAmount)}
                </div>
              </div>

              {/* Proceed to Pay CTA */}
              {paymentConfirmed ? (
                <button
                  type="button"
                  onClick={() => navigate('/customer/my-orders')}
                  className="w-full py-3 px-5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>
                    ✓ {confirmedOrder?.orderCode ? `${confirmedOrder.orderCode} Confirmed` : 'Order Confirmed'} • View My Orders →
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={paying}
                  onClick={handleProceedToPay}
                  className="w-full py-3 px-5 rounded-xl bg-[#F4F4F5] hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed text-[#111113] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Z" />
                  </svg>
                  <span>{paying ? 'Creating Payment Order...' : 'Proceed to Pay'}</span>
                </button>
              )}

              {/* Secure Processing Badge */}
              <div className="flex items-center justify-center gap-2 pt-1 text-[12px] text-zinc-400">
                <svg className="w-4 h-4 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3Zm-1.1 13.3-3.2-3.2 1.4-1.4 1.8 1.8 4.4-4.4 1.4 1.4-5.8 5.8Z" />
                </svg>
                <span>Secure payment processing</span>
              </div>
            </aside>
          </div>
            </>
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

export default AdvPayment
