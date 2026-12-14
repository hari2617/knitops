import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
function KnitOpsBrandHeader() {
  return (
    <div className="flex items-center justify-center gap-4 mb-7 select-none">
      <svg
        className="w-11 h-11 text-white shrink-0"
        viewBox="0 0 40 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17.5 5a2.5 2.5 0 1 1 4.8 1c0 1.3-1.2 1.9-2.3 2.5v1.4" />
        <path d="M13 10.2 6.5 13.6 3.5 19.2l4 2.2 1.8-3.2V31h21.4V18.2l1.8 3.2 4-2.2-3-5.6-6.5-3.4a7.6 7.6 0 0 1-14 0Z" />
        <path d="M15.2 11.4a5.4 5.4 0 0 0 9.6 0" strokeOpacity="0.65" />
      </svg>

      <div className="h-10 w-px bg-white/[0.16]" />

      <div className="leading-tight">
        <div className="text-[26px] font-bold tracking-tight text-white leading-none">
          KnitOps
        </div>
        <div className="text-[12px] text-zinc-400 mt-1">
          Fashion Management System
        </div>
      </div>
    </div>
  )
}

function BackgroundBands() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-24 -top-24 w-[460px] h-[900px] rotate-[34deg] bg-gradient-to-b from-white/[0.03] via-white/[0.015] to-transparent" />
      <div className="absolute -right-24 -bottom-24 w-[460px] h-[900px] rotate-[34deg] bg-gradient-to-t from-white/[0.035] via-white/[0.015] to-transparent" />
    </div>
  )
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }
  return (
    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <path d="m2 2 20 20" />
    </svg>
  )
}

const SignUp = () => {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const handleSubmit =async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setStatusMsg('')

    const trimmedName = fullName.trim()
    const trimmedContact = contactNumber.trim()

    if (!trimmedName || !trimmedContact || !password || !confirmPassword) {
      setErrorMsg('Please fill in all fields.')
      return
    }
    if(password.length<8 || confirmPassword.length<8){
      setErrorMsg('Password length should be greater than 8.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }

    try {
        const res = await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/auth/signup`,
            {
                fullName: trimmedName,
                contactNumber: trimmedContact,
                password
            },
             { withCredentials: true }
        );

        // console.log(res)

        setStatusMsg('Account created successfully');
        setConfirmPassword("")
        setContactNumber("")
        setFullName("")
        setPassword("")

        // setTimeout(() => {
        //     navigate('/login');
        // }, 3000);

    } catch (error) {
        console.error('Signup error:', error);

        setErrorMsg(
            error.response?.data?.message ||
            'Signup failed. Please try again.'
        );
    }
  }

  return (
    <div className="min-h-screen bg-[#0D0D0F] text-zinc-100 flex flex-col items-center justify-center px-4 py-10 relative font-sans antialiased selection:bg-zinc-700 selection:text-white">
      <BackgroundBands />

      <div className="relative z-10 w-full max-w-[440px]">
        <KnitOpsBrandHeader />

        <div className="rounded-2xl bg-[#161618]/95 border border-white/[0.08] p-7 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-sm">
          <div className="text-center mb-6">
            <h1 className="text-[24px] font-bold text-white tracking-tight">
              Create Account
            </h1>
            <p className="text-[13px] text-zinc-400 mt-1">
              Sign up to get started
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-300">
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div className="relative">
              <svg
                className="w-[17px] h-[17px] text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5Z" />
              </svg>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                autoComplete="name"
                className="w-full rounded-xl bg-[#212125] border border-white/[0.08] focus:border-white/[0.22] pl-11 pr-4 py-3 text-[13.5px] text-white placeholder:text-zinc-400 outline-none transition-colors"
              />
            </div>

            {/* Contact Number */}
            <div className="relative">
              <svg
                className="w-[17px] h-[17px] text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
              </svg>
              <input
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="Contact Number"
                autoComplete="tel"
                className="w-full rounded-xl bg-[#212125] border border-white/[0.08] focus:border-white/[0.22] pl-11 pr-4 py-3 text-[13.5px] text-white placeholder:text-zinc-400 outline-none transition-colors"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <svg
                className="w-[17px] h-[17px] text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Zm2 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
              </svg>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="new-password"
                className="w-full rounded-xl bg-[#212125] border border-white/[0.08] focus:border-white/[0.22] pl-11 pr-11 py-3 text-[13.5px] text-white placeholder:text-zinc-400 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            {/* Re-type Password */}
            <div className="relative">
              <svg
                className="w-[17px] h-[17px] text-white absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Zm2 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
              </svg>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type Password"
                autoComplete="new-password"
                className="w-full rounded-xl bg-[#212125] border border-white/[0.08] focus:border-white/[0.22] pl-11 pr-11 py-3 text-[13.5px] text-white placeholder:text-zinc-400 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>

            {/* Sign Up Button */}
            <button
              type="submit"
              className="w-full py-3 px-4 mt-1 rounded-xl bg-[#F4F4F5] hover:bg-white text-[#111113] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
            >
              <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
              </svg>
              <span>Sign Up</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-5 flex items-center justify-center">
            <div className="w-full border-t border-white/[0.08]" />
            <span className="px-3 text-[12px] text-zinc-400 bg-[#161618] absolute">or</span>
          </div>

          {/* Login Link */}
          <p className="text-center text-[13px] text-zinc-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-white hover:underline ml-1"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignUp
