import React from 'react'
import { Link } from 'react-router-dom'
import AboutLayout from './AboutLayout'

const CAPABILITIES = [
  {
    title: 'Custom Knitwear Manufacturing',
    desc: 'End-to-end production for 100% combed cotton, piqué, French terry, and fleece garments from 160 GSM to 320+ GSM.',
  },
  {
    title: 'Transparent Quotation Workflow',
    desc: 'Submit product requirements, fabric composition, color codes, sizes, and target delivery dates to receive itemized quotations within 1–2 business days.',
  },
  {
    title: 'Real-Time Order Tracking',
    desc: 'Track confirmed manufacturing orders across every stage: Order Confirmed, Production In Progress, Quality Check, Shipped, and Delivered.',
  },
  {
    title: 'Quality & Customization',
    desc: 'Support for logo printing, screen printing, embroidery, custom woven labels, and multi-size batch production (S to XXL).',
  },
]

const AboutUs = () => {
  return (
    <AboutLayout
      badge="Company Overview"
      title="About KnitOps"
      subtitle="KnitOps is a B2B fashion and knitwear manufacturing portal headquartered in Tiruppur, Tamil Nadu, helping apparel brands and retailers streamline custom garment sourcing."
    >
      <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Who We Are</h2>
        <p className="text-[13.5px] text-zinc-300 leading-relaxed">
          Operating out of India&apos;s knitwear capital in Tiruppur, <strong className="text-white">KnitOps</strong> bridges the gap between apparel retailers, private-label brands, and precision knitwear manufacturing units. Our Customer Portal enables buyers to browse standardized garment specifications, submit custom manufacturing queries, review transparent per-piece quotations, pay a 30% advance securely online, and monitor production milestones through delivery.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
            <div className="text-lg font-semibold text-white">160 – 320+ GSM</div>
            <div className="text-xs text-zinc-400 mt-1">Combed Cotton, Piqué &amp; Fleece</div>
          </div>
          <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
            <div className="text-lg font-semibold text-white">100+ Pieces MOQ</div>
            <div className="text-xs text-zinc-400 mt-1">Flexible batch sizes for growing brands</div>
          </div>
          <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
            <div className="text-lg font-semibold text-white">Tiruppur, TN</div>
            <div className="text-xs text-zinc-400 mt-1">Direct factory manufacturing hub</div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CAPABILITIES.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-2"
          >
            <h3 className="text-[15px] font-semibold text-white">{item.title}</h3>
            <p className="text-[13px] text-zinc-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">Business &amp; Registered Details</h2>
          <p className="text-[13px] text-zinc-400 mt-1">
            Managed by <span className="text-zinc-200 font-medium">SRIHARI B V</span> · Selvapuram 3rd Street, Mannarai, Tiruppur - 641607 · +91 6384600456
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/pricing"
            className="px-4 py-2 rounded-xl bg-[#202024] hover:bg-[#2A2A30] border border-white/[0.1] text-xs font-medium text-zinc-200"
          >
            View Pricing
          </Link>
          <Link
            to="/contact"
            className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-xs font-semibold"
          >
            Contact Us →
          </Link>
        </div>
      </section>
    </AboutLayout>
  )
}

export default AboutUs
