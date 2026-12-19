import React from 'react'
import AboutLayout from './AboutLayout'

const REFUND_SECTIONS = [
  {
    title: '1. Order Cancellation Before Production',
    body: 'Confirmed orders may be cancelled within 24 hours of advance payment provided raw yarn/fabric procurement and knitting have not commenced. In such cases, a full refund of the 30% advance payment will be issued after deducting any non-refundable payment gateway processing fees.',
  },
  {
    title: '2. Cancellation After Production Begins',
    body: 'Because KnitOps manufactures custom B2B knitwear made to your exact GSM, sizing, dye color, and branding specifications, cancellations requested after fabric knitting, dyeing, cutting, or printing has begun cannot receive a full refund. Any eligible partial refund will deduct actual material and labor costs incurred up to the cancellation date.',
  },
  {
    title: '3. Defective Goods, Quality Mismatch & Shortages',
    body: 'Every batch undergoes quality inspection before dispatch. If you receive garments with verified manufacturing defects, incorrect sizing ratios, or quantity shortages, please report the issue within 7 calendar days of delivery with clear photos/videos and your Order ID.',
  },
  {
    title: '4. Resolution: Replacement, Rework, or Refund',
    body: 'For validated quality or shortage claims, KnitOps will either rework/replace the affected pieces at no extra cost or issue a prorated refund corresponding to the defective quantity.',
  },
  {
    title: '5. Refund Timeline',
    body: 'Once a cancellation or quality refund is approved, the refund is initiated within 2 business days and credited back to the original payment method (UPI, Credit/Debit Card, or Net Banking) via Razorpay within 5–7 business days, subject to your bank’s processing timelines.',
  },
  {
    title: '6. How to Request a Cancellation or Refund',
    body: 'To initiate a cancellation or refund request, contact SRIHARI B V on +91 6384600456 with your Order ID / Query Code, or visit our office at Selvapuram 3rd Street, Mannarai, Tiruppur - 641607.',
  },
]

const RefundPolicy = () => {
  return (
    <AboutLayout
      badge="Customer Assurance"
      title="Cancellation & Refund Policy"
      subtitle="Clear, fair guidelines for B2B custom knitwear order cancellations, quality claims, and refund processing."
    >
      <div className="space-y-4">
        {REFUND_SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="rounded-2xl bg-[#151517] border border-white/[0.08] p-5 space-y-2"
          >
            <h2 className="text-[15px] font-semibold text-white">{sec.title}</h2>
            <p className="text-[13px] text-zinc-300 leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>
    </AboutLayout>
  )
}

export default RefundPolicy
