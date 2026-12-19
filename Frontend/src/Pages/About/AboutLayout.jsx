import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PolicySidebarLinks from './PolicySidebarLinks'

const ABOUT_LINKS = [
  { id: 'about', label: 'About Us', path: '/about' },
  { id: 'contact', label: 'Contact Us', path: '/contact' },
  { id: 'pricing', label: 'Pricing Details', path: '/pricing' },
  { id: 'terms', label: 'Terms & Conditions', path: '/terms' },
  { id: 'privacy', label: 'Privacy Policy', path: '/privacy' },
  { id: 'refund-policy', label: 'Cancellation & Refund', path: '/refund-policy' },
]

const PORTAL_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/customer/dashboard' },
  { id: 'catalog', label: 'Product Catalog', path: '/customer/product-catalog' },
  { id: 'submit-query', label: 'Submit Query', path: '/customer/submit-query' },
  { id: 'my-queries', label: 'My Queries', path: '/customer/my-queries' },
  { id: 'quotations', label: 'Quotations', path: '/customer/quotations' },
  { id: 'my-orders', label: 'My Orders', path: '/customer/my-orders' },
]

function PortalNavIcon({ id }) {
  const stroke = '#8E8E95'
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
          <path d="M14 3v5h5M9 13h6M9 17h4" />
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

const AboutLayout = ({ title, subtitle, badge, children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-zinc-100 flex font-sans antialiased selection:bg-zinc-700 selection:text-white">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[238px] bg-[#111113] border-r border-white/[0.07] flex flex-col justify-between px-3.5 py-5 overflow-y-auto transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div
            onClick={() => navigate('/customer/dashboard')}
            className="flex items-center gap-3 px-2 mb-6 cursor-pointer"
          >
            <svg className="w-8 h-8 text-white shrink-0" viewBox="0 0 36 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 4.5a2 2 0 1 1 3.8.8c0 1.1-1 1.6-1.8 2.1v1.2" />
              <path d="M11 8.6 6 11.4 3.5 16l3.2 1.8 1.5-2.6V27h19.6V15.2l1.5 2.6L32.5 16 30 11.4l-5-2.8a7.4 7.4 0 0 1-14 0Z" />
            </svg>
            <div className="leading-tight">
              <div className="text-[19px] font-semibold tracking-tight text-white">KnitOps</div>
              <div className="text-[11px] text-zinc-400">Customer Portal</div>
            </div>
          </div>

          <nav className="space-y-1">
            {PORTAL_NAV_ITEMS.map((item) => {
              const active = location.pathname === item.path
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
                      ? 'bg-[#232327] text-white'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <PortalNavIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              )
            })}

            <PolicySidebarLinks onNavigate={() => setMobileMenuOpen(false)} />
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.06] px-2 text-[11px] text-zinc-500 leading-relaxed">
          <div className="font-medium text-zinc-300">KnitOps Manufacturing</div>
          <div>Tiruppur, Tamil Nadu - 641607</div>
          <div className="mt-0.5">+91 6384600456</div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[64px] border-b border-white/[0.05] px-4 sm:px-7 flex items-center justify-between gap-4 bg-[#0D0D0F]">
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
              onClick={() => navigate('/customer/dashboard')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#161618] hover:bg-[#1E1E22] border border-white/[0.08] text-[12px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <span>←</span>
              <span>Back to Portal</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-zinc-400">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg bg-[#161618] hover:bg-[#1F1F24] border border-white/[0.08] text-zinc-200 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/customer/product-catalog"
              className="px-3 py-1.5 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#111113] font-semibold transition-colors"
            >
              Explore Catalog
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1100px] w-full mx-auto space-y-6">
          <div className="border-b border-white/[0.07] pb-5">
            {badge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-[11px] font-medium text-zinc-300 mb-2.5">
                {badge}
              </span>
            )}
            <h1 className="text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[13.5px] text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </main>

        {/* Compliance Footer */}
        <footer className="border-t border-white/[0.06] bg-[#0D0D0F] px-4 sm:px-8 py-5 mt-8">
          <div className="max-w-[1100px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-400">
            <div>
              <span className="font-semibold text-zinc-200">KnitOps</span> — Fashion &amp; Knitwear Manufacturing Management System · Tiruppur, Tamil Nadu
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {ABOUT_LINKS.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`hover:text-white transition-colors ${
                    location.pathname === item.path ? 'text-white font-medium' : 'text-zinc-400'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default AboutLayout
