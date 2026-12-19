import React from 'react'
import AboutLayout from './AboutLayout'

const PRIVACY_SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you register or submit manufacturing queries on KnitOps, we collect your full name, contact number, business/organization details, shipping and billing addresses, GST information (where applicable), garment specifications, and uploaded reference files.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your information is used strictly to evaluate manufacturing feasibility, prepare accurate quotations, process advance and balance payments, manufacture and ship your orders, and communicate real-time order updates.',
  },
  {
    title: '3. Payment Security & Razorpay Integration',
    body: 'Online payments on KnitOps are processed through Razorpay, a PCI-DSS compliant payment gateway. KnitOps does not collect, process, or store your debit/credit card numbers, CVV, net banking credentials, or UPI PINs on our servers. Only transaction references and payment statuses are recorded for order verification.',
  },
  {
    title: '4. Cookies & Authentication',
    body: 'We use secure HTTP-only authentication cookies solely to maintain your logged-in session and protect access to your queries, quotations, and orders. We do not sell or rent customer data to third-party advertisers.',
  },
  {
    title: '5. Data Retention & Customer Rights',
    body: 'Order and quotation records are retained as required for manufacturing fulfillment, warranty support, and statutory accounting compliance. You may request corrections or deletion of your account information by contacting our support team.',
  },
  {
    title: '6. Grievance & Privacy Contact',
    body: 'For privacy concerns or data requests, please contact SRIHARI B V at +91 6384600456 or write to Selvapuram 3rd Street, Mannarai, Tiruppur - 641607, Tamil Nadu, India.',
  },
]

const PrivacyPolicy = () => {
  return (
    <AboutLayout
      badge="Data Protection"
      title="Privacy Policy"
      subtitle="Last Updated: December 2026 · KnitOps is committed to protecting the confidentiality of your business, design files, and payment transactions."
    >
      <div className="space-y-4">
        {PRIVACY_SECTIONS.map((sec) => (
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

export default PrivacyPolicy
