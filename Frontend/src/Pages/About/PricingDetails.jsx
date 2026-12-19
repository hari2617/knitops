import React from 'react'
import { Link } from 'react-router-dom'
import AboutLayout from './AboutLayout'

const CATALOG_PRICING = [
  {
    product: 'Classic Cotton T-Shirt',
    category: 'T-Shirts',
    fabric: '100% Cotton',
    gsm: '180 GSM',
    sizes: 'S – XXL',
    moq: '200 pieces',
    startingPrice: '₹350 / piece',
    leadTime: '12 – 15 business days',
  },
  {
    product: 'Long Sleeve T-Shirt',
    category: 'T-Shirts',
    fabric: '100% Cotton',
    gsm: '180 GSM',
    sizes: 'S – XXL',
    moq: '200 pieces',
    startingPrice: '₹400 / piece',
    leadTime: '14 – 16 business days',
  },
  {
    product: 'Polo T-Shirt',
    category: 'Polo Shirts',
    fabric: '100% Cotton Piqué',
    gsm: '220 GSM',
    sizes: 'S – XXL',
    moq: '150 pieces',
    startingPrice: '₹500 / piece',
    leadTime: '14 – 18 business days',
  },
  {
    product: 'Crew Neck Sweatshirt',
    category: 'Sweatshirts',
    fabric: 'Cotton Blend',
    gsm: '280 GSM',
    sizes: 'S – XXL',
    moq: '100 pieces',
    startingPrice: '₹750 / piece',
    leadTime: '18 – 22 business days',
  },
  {
    product: 'Pullover Hoodie',
    category: 'Hoodies',
    fabric: 'Cotton Blend Fleece',
    gsm: '320 GSM',
    sizes: 'S – XXL',
    moq: '100 pieces',
    startingPrice: '₹950 / piece',
    leadTime: '20 – 25 business days',
  },
]

const PricingDetails = () => {
  return (
    <AboutLayout
      badge="Transparent B2B Pricing"
      title="Pricing Details"
      subtitle="All prices are listed in Indian Rupees (INR / ₹). Final unit pricing is confirmed via an official quotation based on quantity, fabric GSM, and customization."
    >
      <section className="rounded-2xl bg-[#151517] border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white">Standard Product Pricing Matrix</h2>
          <span className="text-xs text-zinc-400">Currency: INR (₹) • Volume discounts available</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-white/[0.07] text-xs font-medium text-zinc-400">
                <th className="py-3.5 pl-6 pr-4">Product</th>
                <th className="py-3.5 px-4">Fabric &amp; GSM</th>
                <th className="py-3.5 px-4">Sizes</th>
                <th className="py-3.5 px-4">MOQ</th>
                <th className="py-3.5 px-4">Est. Lead Time</th>
                <th className="py-3.5 pl-4 pr-6 text-right">Starting Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {CATALOG_PRICING.map((row) => (
                <tr key={row.product} className="hover:bg-white/[0.02]">
                  <td className="py-4 pl-6 pr-4">
                    <div className="font-medium text-white">{row.product}</div>
                    <div className="text-[11.5px] text-zinc-400">{row.category}</div>
                  </td>
                  <td className="py-4 px-4 text-zinc-300">
                    {row.fabric} • {row.gsm}
                  </td>
                  <td className="py-4 px-4 text-zinc-300">{row.sizes}</td>
                  <td className="py-4 px-4 text-zinc-300">{row.moq}</td>
                  <td className="py-4 px-4 text-zinc-300">{row.leadTime}</td>
                  <td className="py-4 pl-4 pr-6 text-right font-semibold text-white">
                    {row.startingPrice}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-2.5">
          <h3 className="text-[15px] font-semibold text-white">Payment Structure (30% / 70%)</h3>
          <p className="text-[13px] text-zinc-400 leading-relaxed">
            Upon accepting a quotation, <strong className="text-zinc-200">30% of the total quoted order value</strong> is collected online as an advance payment via Razorpay (UPI, Credit/Debit Cards, or Net Banking) to lock raw materials and schedule production. The remaining <strong className="text-zinc-200">70% balance</strong> is settled prior to final dispatch according to the quotation terms.
          </p>
        </div>

        <div className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-2.5">
          <h3 className="text-[15px] font-semibold text-white">Customizations &amp; Taxes</h3>
          <p className="text-[13px] text-zinc-400 leading-relaxed">
            Logo printing, embroidery, screen printing, custom dyeing (hex-matched colorways), and private-label packaging are quoted transparently per order. Applicable GST and shipping charges are itemized clearly in each quotation prior to checkout.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          to="/customer/product-catalog"
          className="px-4 py-2 rounded-xl bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.1] text-xs font-medium text-zinc-200"
        >
          Browse Product Catalog
        </Link>
        <Link
          to="/customer/submit-query"
          className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-xs font-semibold"
        >
          Request Custom Quotation →
        </Link>
      </div>
    </AboutLayout>
  )
}

export default PricingDetails
