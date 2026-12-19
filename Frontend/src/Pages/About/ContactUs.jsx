import React, { useState } from 'react'
import AboutLayout from './AboutLayout'

const ContactUs = () => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    setName('')
    setPhone('')
    setMessage('')
  }

  return (
    <AboutLayout
      badge="Customer Support & Office"
      title="Contact Us"
      subtitle="Reach out to KnitOps for bulk knitwear inquiries, order status support, quotation clarifications, or payment assistance."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Contact Details */}
        <section className="lg:col-span-5 rounded-2xl bg-[#151517] border border-white/[0.08] p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">Direct Contact Information</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Official business contact &amp; registered manufacturing address
            </p>
          </div>

          <div className="space-y-4 text-[13px]">
            <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Contact Person / Proprietor
              </div>
              <div className="text-[14.5px] font-semibold text-white mt-1">SRIHARI B V</div>
            </div>

            <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Phone / WhatsApp Number
              </div>
              <a
                href="tel:+916384600456"
                className="inline-block text-[14.5px] font-semibold text-white hover:underline mt-1"
              >
                +91 6384600456
              </a>
            </div>

            <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Operating Address
              </div>
              <div className="text-[13.5px] font-medium text-zinc-200 mt-1 leading-relaxed">
                Selvapuram 3rd Street, Mannarai,
                <br />
                Tiruppur - 641607,
                <br />
                Tamil Nadu, India
              </div>
            </div>

            <div className="rounded-xl bg-[#101012] border border-white/[0.07] p-4">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                Business Hours
              </div>
              <div className="text-[13px] text-zinc-300 mt-1">
                Monday – Saturday · 9:30 AM – 6:30 PM IST
              </div>
            </div>
          </div>
        </section>

        {/* Inquiry Showcase Form */}
        <section className="lg:col-span-7 rounded-2xl bg-[#151517] border border-white/[0.08] p-6">
          <h2 className="text-base font-semibold text-white">Send a Message</h2>
          <p className="text-xs text-zinc-400 mt-1 mb-5">
            Have a question about an order, quotation, or custom manufacturing specification?
          </p>

          {sent && (
            <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-4 py-3 text-xs text-emerald-300">
              Thank you for contacting KnitOps. For urgent support, please call +91 6384600456.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-300 mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.22] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-300 mb-1.5">Contact Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 9876543210"
                className="w-full rounded-xl bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.22] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-300 mb-1.5">Message / Query Details</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your garment requirements, order reference, or support request..."
                className="w-full rounded-xl bg-[#1B1B1E] border border-white/[0.08] focus:border-white/[0.22] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-xs font-semibold transition-colors cursor-pointer"
            >
              Send Message →
            </button>
          </form>
        </section>
      </div>
    </AboutLayout>
  )
}

export default ContactUs
