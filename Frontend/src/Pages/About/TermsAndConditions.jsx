import React from 'react'
import AboutLayout from './AboutLayout'

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing the KnitOps Customer Portal, submitting manufacturing queries, accepting quotations, or making payments through our platform, you agree to be bound by these Terms & Conditions. KnitOps is operated by SRIHARI B V from Tiruppur, Tamil Nadu, India.',
  },
  {
    title: '2. Manufacturing Queries & Quotations',
    body: 'Submitting a query does not constitute a binding order. All quotations issued by KnitOps specify per-unit pricing in INR, total order value, expected delivery timelines, fabric GSM, and minimum order quantities (MOQ). Quotations remain valid for 7 calendar days unless stated otherwise.',
  },
  {
    title: '3. Order Confirmation & Payment Terms',
    body: 'An order is officially confirmed and scheduled for production only after the customer accepts the quotation and successfully completes the 30% advance payment via our authorized payment gateway (Razorpay). The remaining 70% balance must be cleared before dispatch or per mutually agreed invoice terms.',
  },
  {
    title: '4. Production, Customization & Delivery',
    body: 'Customers are responsible for verifying garment sizes, color hex codes, fabric composition, and uploaded artwork/logos prior to confirming an order. While KnitOps strives to meet all expected delivery dates, minor variations in shade (±3% dye lot tolerance) and delivery timelines due to logistics or force majeure events may occur.',
  },
  {
    title: '5. Intellectual Property',
    body: 'All brand logos, designs, and reference files uploaded by customers remain the intellectual property of the respective customer. Customers warrant that they hold full rights to reproduce any submitted logos or artwork.',
  },
  {
    title: '6. Governing Law & Disputes',
    body: 'These Terms & Conditions are governed by the laws of India. Any disputes arising out of orders, payments, or deliveries shall be subject to the exclusive jurisdiction of the courts in Tiruppur, Tamil Nadu.',
  },
]

const TermsAndConditions = () => {
  return (
    <AboutLayout
      badge="Legal Agreement"
      title="Terms & Conditions"
      subtitle="Effective Date: December 2026 · Please read these terms carefully before placing bulk knitwear manufacturing orders on KnitOps."
    >
      <div className="space-y-4">
        {SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-2"
          >
            <h2 className="text-[15px] font-semibold text-white">{sec.title}</h2>
            <p className="text-[13px] text-zinc-300 leading-relaxed">{sec.body}</p>
          </section>
        ))}

        <section className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 text-[13px] text-zinc-400">
          Questions regarding these Terms &amp; Conditions may be directed to{' '}
          <span className="text-zinc-200 font-medium">SRIHARI B V</span> at{' '}
          <span className="text-zinc-200">+91 6384600456</span> or Selvapuram 3rd Street, Mannarai, Tiruppur - 641607.
        </section>
      </div>
    </AboutLayout>
  )
}

export default TermsAndConditions
