import axios from 'axios'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { performLogout, useCurrentUser } from '../../utils/authSession'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/customer/dashboard' },
  { id: 'catalog', label: 'Product Catalog', path: '/customer/product-catalog' },
  { id: 'submit-query', label: 'Submit Query', path: '/customer/submit-query' },
  { id: 'my-queries', label: 'My Queries', path: '/customer/my-queries' },
  { id: 'quotations', label: 'Quotations', path: '/customer/quotations' },
  { id: 'my-orders', label: 'My Orders', path: '/customer/my-orders' },
]

const CATEGORIES = [
  'All Products',
  'T-Shirts',
  'Polo Shirts',
  'Sweatshirts',
  'Hoodies',
  'Others',
]

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL']

function mapCategoryFromDb(category) {
  switch (category) {
    case 'T_SHIRT':
      return 'T-Shirts'
    case 'POLO':
      return 'Polo Shirts'
    case 'SWEATSHIRT':
      return 'Sweatshirts'
    case 'HOODIE':
      return 'Hoodies'
    case 'OTHER':
      return 'Others'
    default:
      return category || 'Others'
  }
}

function inferGarmentType(category, name = '') {
  const lower = `${category} ${name}`.toLowerCase()
  if (lower.includes('polo')) return 'polo-navy'
  if (lower.includes('sweatshirt')) return 'sweatshirt-grey'
  if (lower.includes('hoodie')) return 'hoodie-navy'
  if (lower.includes('long')) return 'longsleeve-white'
  if (lower.includes('t-shirt') || lower.includes('tee')) return 'tee-black'
  return 'custom-knitwear'
}

function formatSizesRange(sizes) {
  if (!Array.isArray(sizes) || sizes.length === 0) return 'S - XXL'
  if (sizes.length === 1) return sizes[0]
  const ordered = SIZE_OPTIONS.filter((s) => sizes.includes(s))
  if (ordered.length >= 2 && ordered.length === sizes.length) {
    const firstIdx = SIZE_OPTIONS.indexOf(ordered[0])
    const lastIdx = SIZE_OPTIONS.indexOf(ordered[ordered.length - 1])
    if (lastIdx - firstIdx + 1 === ordered.length) {
      return `${ordered[0]} - ${ordered[ordered.length - 1]}`
    }
  }
  return sizes.join(', ')
}

function normalizeProduct(row) {
  const name = row.productName || row.name || 'Custom Garment'
  const category = mapCategoryFromDb(row.category)
  const gsmNum = Number(row.gsm) || 180
  const moqNum = Number(row.moq) || 100
  const priceNum = Number(row.price) || 0
  return {
    ...row,
    id: row.id,
    name,
    category,
    description: row.description || '',
    fabric: row.fabric || '100% Cotton',
    gsm: `${gsmNum} GSM`,
    gsmValue: gsmNum,
    sizes: formatSizesRange(row.sizes),
    sizesArray: Array.isArray(row.sizes) ? row.sizes : SIZE_OPTIONS,
    price: priceNum,
    popular: Boolean(row.popular),
    moq: `${moqNum} pieces`,
    leadTime: row.leadTime || '14 - 18 days',
    colors:
      Array.isArray(row.colors) && row.colors.length > 0
        ? row.colors
        : ['Black', 'White', 'Navy', 'Heather Grey'],
    imageUrl: row.imageUrl || null,
    garmentType: row.garmentType || inferGarmentType(category, name),
  }
}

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
        <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" fill="none">
          <rect
            x="3.5"
            y="3.5"
            width="17"
            height="17"
            rx="3"
            fill={active ? '#FFFFFF' : 'none'}
            stroke={stroke}
            strokeWidth="1.7"
          />
          <path
            d="M8.5 8h7M9 11.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5"
            stroke={active ? '#161618' : stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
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
        <linearGradient id="catalogBgShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1B1E" />
          <stop offset="55%" stopColor="#26262A" />
          <stop offset="100%" stopColor="#141416" />
        </linearGradient>
        <linearGradient id="catalogSweaterTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C7C82" />
          <stop offset="55%" stopColor="#4F4F54" />
          <stop offset="100%" stopColor="#2B2B2F" />
        </linearGradient>
        <linearGradient id="catalogSweaterMid1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B3B40" />
          <stop offset="50%" stopColor="#5C5C62" />
          <stop offset="100%" stopColor="#262629" />
        </linearGradient>
        <linearGradient id="catalogSweaterMid2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2C2C30" />
          <stop offset="55%" stopColor="#46464B" />
          <stop offset="100%" stopColor="#1E1E21" />
        </linearGradient>
        <linearGradient id="catalogSweaterBot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1F1F23" />
          <stop offset="55%" stopColor="#343438" />
          <stop offset="100%" stopColor="#171719" />
        </linearGradient>
        <linearGradient id="catalogFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="45%" stopColor="#161618" stopOpacity="0" />
          <stop offset="100%" stopColor="#161618" stopOpacity="1" />
        </linearGradient>
        <pattern id="catalogKnitWeave" width="6" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2 Q1.5 0.5 3 2 T6 2" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
        </pattern>
      </defs>

      <rect width="220" height="96" fill="url(#catalogBgShade)" />
      <path d="M0 18 Q55 30 90 96" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" />
      <path d="M18 0 Q65 28 115 96" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#catalogSweaterBot)" />
      <path d="M52 67 Q112 58 176 66 L179 84 Q112 91 49 82 Z" fill="url(#catalogKnitWeave)" />

      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#catalogSweaterMid2)" />
      <path d="M54 52 Q112 43 173 51 L176 67 Q112 74 51 66 Z" fill="url(#catalogKnitWeave)" />

      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#catalogSweaterMid1)" />
      <path d="M57 38 Q112 29 170 37 L173 52 Q112 59 54 51 Z" fill="url(#catalogKnitWeave)" />

      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#catalogSweaterTop)" />
      <path d="M64 22 Q112 13 162 21 Q171 23 170 37 Q112 44 57 38 Q56 25 64 22 Z" fill="url(#catalogKnitWeave)" />
      <path d="M66 23 Q114 16 159 22" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <path d="M59 37 Q112 43 168 36" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M55 51 Q112 58 172 51" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
      <path d="M52 66 Q112 73 175 66" fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="1.2" />

      <rect width="220" height="96" fill="url(#catalogFadeBottom)" />
    </svg>
  )
}

function GarmentArtwork({ type, imageUrl, name }) {
  if (imageUrl) {
    return <img src={imageUrl} alt={name || 'Product'} className="w-full h-full object-cover" />
  }
  switch (type) {
    case 'tee-black':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="teeBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2A2F" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="teeBlackBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1C1C20" />
              <stop offset="50%" stopColor="#111114" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#teeBackdrop)" />
          <ellipse cx="110" cy="144" rx="52" ry="6" fill="rgba(0,0,0,0.55)" />
          {/* T-Shirt Silhouette */}
          <path
            d="M84 14 Q110 25 136 14 L154 21 L180 54 L159 68 L148 48 L148 142 L72 142 L72 48 L61 68 L40 54 L66 21 Z"
            fill="url(#teeBlackBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Subtle fabric folds */}
          <path d="M84 14 Q110 29 136 14" fill="none" stroke="#27272B" strokeWidth="3.5" />
          <path d="M88 18 Q110 27 132 18" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
          <path d="M77 66 Q83 96 78 134" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
          <path d="M139 58 Q135 94 140 132" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1.5" />
          <rect x="104" y="21" width="12" height="5" rx="1" fill="#232327" />
        </svg>
      )

    case 'polo-navy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="poloBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#26272D" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="poloNavyBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#222E4D" />
              <stop offset="55%" stopColor="#18223C" />
              <stop offset="100%" stopColor="#10172B" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#poloBackdrop)" />
          <ellipse cx="110" cy="144" rx="50" ry="6" fill="rgba(0,0,0,0.55)" />
          {/* Polo body */}
          <path
            d="M86 16 L134 16 L152 22 L175 56 L154 68 L145 50 L145 142 L75 142 L75 50 L66 68 L45 56 L68 22 Z"
            fill="url(#poloNavyBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Sleeve cuff trim */}
          <path d="M46 57 L65 68" stroke="#CBD5E1" strokeWidth="1.6" strokeOpacity="0.65" />
          <path d="M174 57 L155 68" stroke="#CBD5E1" strokeWidth="1.6" strokeOpacity="0.65" />
          {/* Placket */}
          <rect x="106" y="26" width="8" height="27" rx="1.5" fill="#141C33" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
          <circle cx="110" cy="34" r="1.4" fill="#94A3B8" />
          <circle cx="110" cy="44" r="1.4" fill="#94A3B8" />
          {/* Collar with white tipping */}
          <path d="M86 15 L108 29 L96 34 L82 22 Z" fill="#1C2744" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.8" />
          <path d="M134 15 L112 29 L124 34 L138 22 Z" fill="#1C2744" stroke="#E2E8F0" strokeWidth="1.1" strokeOpacity="0.8" />
          <rect x="104" y="18" width="12" height="7" rx="1" fill="#E2E8F0" fillOpacity="0.9" />
        </svg>
      )

    case 'sweatshirt-grey':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="sweatBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#28282D" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="sweatGreyBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B4B6BC" />
              <stop offset="55%" stopColor="#94969D" />
              <stop offset="100%" stopColor="#76787F" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#sweatBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.5)" />
          {/* Sweatshirt */}
          <path
            d="M86 14 Q110 24 134 14 L156 22 L176 122 L159 124 L147 54 L147 139 L73 139 L73 54 L61 124 L44 122 L64 22 Z"
            fill="url(#sweatGreyBody)"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Ribbed collar, cuffs & hem */}
          <path d="M85 15 Q110 28 135 15" fill="none" stroke="#808289" strokeWidth="5" strokeLinecap="round" />
          <path d="M87 15 Q110 26 133 15" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          <rect x="73" y="131" width="74" height="8" rx="1" fill="#7D7F86" />
          <path d="M44 117 L61 119 L60 125 L43 123 Z" fill="#7D7F86" />
          <path d="M176 117 L159 119 L160 125 L177 123 Z" fill="#7D7F86" />
          <path d="M74 52 Q82 88 76 128" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
          <path d="M146 52 Q138 88 144 128" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        </svg>
      )

    case 'hoodie-navy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="hoodieBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#25272E" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="hoodieNavyBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#212D4E" />
              <stop offset="55%" stopColor="#161F38" />
              <stop offset="100%" stopColor="#0E1426" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#hoodieBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.55)" />
          {/* Hoodie */}
          <path
            d="M84 22 L136 22 L156 29 L174 123 L157 125 L146 58 L146 140 L74 140 L74 58 L63 125 L46 123 L64 29 Z"
            fill="url(#hoodieNavyBody)"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Hood */}
          <path
            d="M82 26 Q83 6 110 6 Q137 6 138 26 Q122 35 110 35 Q98 35 82 26 Z"
            fill="#1B2644"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
          <path d="M92 22 Q110 13 128 22 Q118 32 110 32 Q102 32 92 22 Z" fill="#0E1425" />
          {/* Drawstrings */}
          <path d="M104 33 L103 58" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M116 33 L117 58" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          {/* Kangaroo Pocket */}
          <path d="M89 96 L131 96 L136 126 L84 126 Z" fill="#131C34" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
          <rect x="74" y="132" width="72" height="8" rx="1" fill="#10182C" />
        </svg>
      )

    case 'longsleeve-white':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="lsBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2A2E" />
              <stop offset="100%" stopColor="#1B1B1E" />
            </radialGradient>
            <linearGradient id="lsWhiteBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="55%" stopColor="#CECED3" />
              <stop offset="100%" stopColor="#B4B4BA" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#lsBackdrop)" />
          <ellipse cx="110" cy="144" rx="52" ry="6" fill="rgba(0,0,0,0.48)" />
          <path
            d="M86 14 Q110 24 134 14 L156 22 L176 124 L161 126 L146 54 L146 140 L74 140 L74 54 L59 126 L44 124 L64 22 Z"
            fill="url(#lsWhiteBody)"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M86 14 Q110 27 134 14" fill="none" stroke="#B4B4BB" strokeWidth="3" />
          <path d="M76 58 Q83 96 79 134" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="2" />
          <path d="M144 58 Q138 96 141 134" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="2" />
        </svg>
      )

    case 'custom-knitwear':
    default:
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full select-none" aria-hidden="true">
          <defs>
            <radialGradient id="ckBackdrop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#2A2B30" />
              <stop offset="100%" stopColor="#1A1A1D" />
            </radialGradient>
            <linearGradient id="ckBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B3D45" />
              <stop offset="55%" stopColor="#2A2B32" />
              <stop offset="100%" stopColor="#1C1D22" />
            </linearGradient>
          </defs>
          <rect width="220" height="150" fill="url(#ckBackdrop)" />
          <ellipse cx="110" cy="144" rx="54" ry="6" fill="rgba(0,0,0,0.55)" />
          <path
            d="M86 15 Q110 25 134 15 L156 22 L176 122 L159 124 L147 54 L147 139 L73 139 L73 54 L61 124 L44 122 L64 22 Z"
            fill="url(#ckBody)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M85 16 Q110 29 135 16" fill="none" stroke="#52535D" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="73" y="131" width="74" height="8" rx="1" fill="#23242A" />
        </svg>
      )
  }
}

function FabricFeatureGraphic() {
  return (
    <svg
      viewBox="0 0 320 520"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fabricBase" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26282C" />
          <stop offset="45%" stopColor="#1A1B1F" />
          <stop offset="100%" stopColor="#0D0E10" />
        </linearGradient>
        <linearGradient id="foldWave1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5C6069" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#2B2D32" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#121316" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="foldWave2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4A4E56" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#222429" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#0E0F12" stopOpacity="0.99" />
        </linearGradient>
        <linearGradient id="foldWave3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B3E45" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#191B1F" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#0C0C0E" stopOpacity="1" />
        </linearGradient>
        <pattern id="ribbedKnit" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="5" height="5" fill="transparent" />
          <path d="M0 1.5 L5 1.5 M0 4 L5 4" stroke="rgba(255,255,255,0.065)" strokeWidth="0.9" />
          <path d="M2.5 0 L2.5 5" stroke="rgba(0,0,0,0.22)" strokeWidth="0.7" />
        </pattern>
        <linearGradient id="bottomOverlay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="35%" stopColor="#0F0F12" stopOpacity="0.05" />
          <stop offset="68%" stopColor="#0F0F12" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0D0D0F" stopOpacity="0.97" />
        </linearGradient>
      </defs>

      <rect width="320" height="520" fill="url(#fabricBase)" />

      {/* Diagonal soft fabric waves */}
      <path d="M-30 220 C80 150, 180 55, 340 -20 L340 160 C210 215, 110 280, -30 350 Z" fill="url(#foldWave1)" />
      <path d="M-30 130 C90 65, 195 10, 340 -50 L340 40 C205 95, 95 160, -30 230 Z" fill="url(#foldWave2)" />
      <path d="M-30 320 C95 245, 210 170, 340 120 L340 285 C215 340, 100 400, -30 460 Z" fill="url(#foldWave2)" />
      <path d="M-30 420 C110 355, 220 290, 340 240 L340 520 L-30 520 Z" fill="url(#foldWave3)" />

      {/* Highlight ridges along folds */}
      <path d="M-20 218 C85 152, 185 60, 335 -12" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="3" />
      <path d="M-20 318 C95 248, 210 175, 335 126" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="2.5" />
      <path d="M-20 128 C90 66, 195 12, 335 -42" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" />

      {/* Micro knit texture */}
      <rect width="320" height="520" fill="url(#ribbedKnit)" />

      {/* Dark vignette for readable typography */}
      <rect width="320" height="520" fill="url(#bottomOverlay)" />
    </svg>
  )
}

const ProductCatalog = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All Products')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [fabricFilter, setFabricFilter] = useState('All')
  const [sortBy, setSortBy] = useState('default')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [toastMsg, setToastMsg] = useState('')
  const { user, displayName, firstInitial } = useCurrentUser('Customer', 'C')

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
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/data/products`,
          { withCredentials: true }
        )
        const rows = Array.isArray(res.data?.data) ? res.data.data : []
        setProducts(rows.map(normalizeProduct))
      } catch (err) {
        console.error(err)
        if (err.response?.status === 401) {
          navigate('/login')
        } else {
          setToastMsg(err.response?.data?.message || 'Unable to load products.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [navigate])

  const fabricOptions = useMemo(() => {
    const set = new Set(products.map((p) => p.fabric).filter(Boolean))
    return ['All', ...Array.from(set)]
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = products.filter((product) => {
      const matchCategory =
        selectedCategory === 'All Products' || product.category === selectedCategory
      const matchFabric =
        fabricFilter === 'All' || product.fabric === fabricFilter
      const matchSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.gsm.toLowerCase().includes(q)
      return matchCategory && matchFabric && matchSearch
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'gsm-desc') {
      return [...list].sort((a, b) => b.gsmValue - a.gsmValue)
    }
    return list
  }, [products, selectedCategory, fabricFilter, searchQuery, sortBy])

  const openQueryForProduct = (product = null) => {
    setSelectedProduct(null)
    navigate('/customer/submit-query', product ? { state: { product } } : undefined)
  }

  const activeFilterCount = (fabricFilter !== 'All' ? 1 : 0) + (sortBy !== 'default' ? 1 : 0)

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
              const active = item.path
                ? location.pathname === item.path
                : false
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    if (item.path) {
                      navigate(item.path)
                    } else if (item.id === 'submit-query') {
                      openQueryForProduct('')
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
                onClick={() => openQueryForProduct('')}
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
                {firstInitial}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-zinc-100 truncate">{displayName}</div>
                <div className="text-[11px] text-zinc-500 truncate">
                  {user?.phoneNumber || 'Customer Account'}
                </div>
              </div>
            </div>
            <button
              type="button"
              title="Sign out"
              onClick={() => performLogout(navigate)}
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
              onClick={() => performLogout(navigate)}
              title={`Sign out (${displayName})`}
              className="w-8 h-8 rounded-full bg-[#242428] border border-white/[0.1] flex items-center justify-center text-[11px] font-semibold text-zinc-200 hover:border-white/[0.22] transition-colors cursor-pointer"
            >
              {firstInitial}
            </button>
          </div>
        </header>

        {/* Main Catalog Content */}
        <main className="flex-1 px-4 sm:px-7 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* Page Header + Filter Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[25px] font-semibold text-white tracking-tight">
                Product Catalog
              </h1>
              <p className="text-[13px] text-zinc-400 mt-0.5">
                Explore our knitwear products and specifications
              </p>
            </div>

            <div className="relative self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setFilterOpen((p) => !p)}
                className="flex items-center gap-2 bg-[#161618] hover:bg-[#1C1C1F] border border-white/[0.09] rounded-xl px-4 py-2 text-[12.5px] font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z" />
                </svg>
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-zinc-200 text-[#111113] text-[10px] font-semibold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {filterOpen && (
                <div className="absolute right-0 mt-2 z-20 w-60 rounded-xl bg-[#18181B] border border-white/[0.1] p-3.5 shadow-2xl space-y-3">
                  <div>
                    <div className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                      Fabric
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {fabricOptions.map((fab) => (
                        <button
                          key={fab}
                          type="button"
                          onClick={() => setFabricFilter(fab)}
                          className={`px-2.5 py-1 rounded-lg text-[11.5px] transition-colors cursor-pointer ${
                            fabricFilter === fab
                              ? 'bg-zinc-200 text-[#111113] font-medium'
                              : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                          }`}
                        >
                          {fab}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                      Sort By
                    </div>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full rounded-lg bg-[#101012] border border-white/[0.1] px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
                    >
                      <option value="default">Featured</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="gsm-desc">GSM: Heavy to Light</option>
                    </select>
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setFabricFilter('All')
                        setSortBy('default')
                      }}
                      className="w-full text-center text-[11.5px] text-zinc-400 hover:text-white pt-1 cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D4D4D8] text-[#111113]'
                      : 'bg-[#161618] hover:bg-[#1D1D21] text-zinc-300 border border-white/[0.08]'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>

          {/* Catalog Grid + Right Feature Card */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            {/* Product Cards Grid */}
            <div className="xl:col-span-9">
              {loading ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] p-10 text-center flex items-center justify-center min-h-[340px] text-sm text-zinc-400">
                  Loading products...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-2xl bg-[#151517] border border-white/[0.07] p-10 text-center flex flex-col items-center justify-center min-h-[340px]">
                  <p className="text-[15px] font-medium text-zinc-200">
                    No matching products in this view
                  </p>
                  <p className="text-[13px] text-zinc-400 mt-1 max-w-md">
                    Need custom knitwear specifications outside our standard catalog? Submit a custom manufacturing query.
                  </p>
                  <button
                    type="button"
                    onClick={() => openQueryForProduct('')}
                    className="mt-4 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-[#111113] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Submit Custom Query →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-2xl bg-[#151517] border border-white/[0.07] hover:border-white/[0.14] overflow-hidden flex flex-col transition-colors group"
                    >
                      {/* Product Image Header */}
                      <div className="relative h-[168px] bg-[#1B1B1E] overflow-hidden border-b border-white/[0.05]">
                        <GarmentArtwork
                          type={product.garmentType}
                          imageUrl={product.imageUrl}
                          name={product.name}
                        />
                        {product.popular && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#121214]/90 border border-white/[0.14] text-[11px] font-medium text-zinc-200 shadow-sm">
                            <span className="text-[10px]">★</span>
                            <span>Popular</span>
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h2 className="text-[15px] font-semibold text-white tracking-tight">
                            {product.name}
                          </h2>
                          <p className="text-[12px] text-zinc-400 mt-1 leading-relaxed min-h-[36px]">
                            {product.description}
                          </p>
                        </div>

                        <div className="mt-3.5 pt-3 border-t border-white/[0.05] space-y-3.5">
                          {/* Specs Row */}
                          <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" />
                                <path d="m4 12 8 4.5 8-4.5" />
                                <path d="m4 16.5 8 4.5 8-4.5" />
                              </svg>
                              <span className="truncate">{product.fabric}</span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 8h12l1.5 11h-15L6 8Z" />
                                <path d="M9 8a3 3 0 0 1 6 0" />
                              </svg>
                              <span>{product.gsm}</span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                              </svg>
                              <span>{product.sizes}</span>
                            </span>
                          </div>

                          {/* Price & Action */}
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <div className="text-[12px] text-zinc-400">
                              From{' '}
                              <span className="text-[15px] font-semibold text-white">
                                ₹{product.price}
                              </span>{' '}
                              / piece
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="px-3 py-1.5 rounded-lg bg-[#222226] hover:bg-[#2C2C32] border border-white/[0.08] text-[11.5px] font-medium text-zinc-200 transition-colors cursor-pointer shrink-0"
                            >
                              View Details →
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Right Vertical Feature Card */}
            <aside className="xl:col-span-3 rounded-2xl bg-[#141416] border border-white/[0.08] overflow-hidden relative min-h-[320px] xl:min-h-[540px] flex flex-col justify-end">
              <FabricFeatureGraphic />
              <div className="relative z-10 p-5 sm:p-6">
                <h2 className="text-[18px] font-semibold text-white leading-snug tracking-tight">
                  Premium Knitwear
                  <br />
                  Manufacturing
                </h2>
                <p className="text-[12.5px] text-zinc-400 mt-1.5">
                  Quality. Precision. On Time.
                </p>
                <button
                  type="button"
                  onClick={() => openQueryForProduct('')}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#111113] text-[12.5px] font-semibold transition-colors cursor-pointer shadow-lg"
                >
                  <span>Submit a Query</span>
                  <span>→</span>
                </button>
              </div>
            </aside>
          </div>
        </main>
      </div>

      {/* Product Details Modal (Frontend-only) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#161618] border border-white/[0.1] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 bg-[#1B1B1E] border-b border-white/[0.07]">
              <GarmentArtwork
                type={selectedProduct.garmentType}
                imageUrl={selectedProduct.imageUrl}
                name={selectedProduct.name}
              />
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/50 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Close product details"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                    {selectedProduct.category}
                  </span>
                  <h3 className="text-lg font-semibold text-white mt-0.5">
                    {selectedProduct.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-zinc-400">Starting Price</div>
                  <div className="text-lg font-semibold text-white">
                    ₹{selectedProduct.price} <span className="text-xs font-normal text-zinc-400">/ piece</span>
                  </div>
                </div>
              </div>

              <p className="text-[13px] text-zinc-400 leading-relaxed">
                {selectedProduct.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-2.5">
                  <div className="text-[10.5px] text-zinc-500">Fabric</div>
                  <div className="text-xs font-medium text-zinc-200 mt-0.5">{selectedProduct.fabric}</div>
                </div>
                <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-2.5">
                  <div className="text-[10.5px] text-zinc-500">Weight</div>
                  <div className="text-xs font-medium text-zinc-200 mt-0.5">{selectedProduct.gsm}</div>
                </div>
                <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-2.5">
                  <div className="text-[10.5px] text-zinc-500">MOQ</div>
                  <div className="text-xs font-medium text-zinc-200 mt-0.5">{selectedProduct.moq}</div>
                </div>
                <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-2.5">
                  <div className="text-[10.5px] text-zinc-500">Lead Time</div>
                  <div className="text-xs font-medium text-zinc-200 mt-0.5">{selectedProduct.leadTime}</div>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-zinc-400 mb-1.5">Available Colorways</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.colors.map((color) => (
                    <span
                      key={color}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[11.5px] text-zinc-300"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-white/[0.05] hover:bg-white/[0.1] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => openQueryForProduct(selectedProduct)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#111113] bg-zinc-100 hover:bg-white cursor-pointer"
                >
                  Request Quote →
                </button>
              </div>
            </div>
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

export default ProductCatalog
