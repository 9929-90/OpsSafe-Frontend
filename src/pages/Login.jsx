import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { authAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Helmet } from 'react-helmet'


const SLIDE = {
  initial:    { opacity: 0, x: 16 },
  animate:    { opacity: 1, x: 0 },
  exit:       { opacity: 0, x: -16 },
  transition: { duration: 0.22, ease: 'easeInOut' },
}

function OtpInput({ value, onChange, disabled }) {
  const digits = value.padEnd(8, '').split('')

  const handleChange = (e, idx) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1)
    const arr = value.padEnd(8, '').split('')
    arr[idx] = char
    onChange(arr.join('').trimEnd())
    if (char && idx < 7) {
      document.getElementById(`otp-${idx + 1}`)?.focus()
    }
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8)
    onChange(text)
    document.getElementById(`otp-${Math.min(text.length, 7)}`)?.focus()
  }

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <input
          key={i}
          id={`otp-${i}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ''}
          onChange={e => handleChange(e, i)}
          onKeyDown={e => handleKeyDown(e, i)}
          onPaste={handlePaste}
          disabled={disabled}
          style={{
            width: '36px',
            height: '42px',
            flexShrink: 0,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px',
            textAlign: 'center',
            fontSize: '16px',
            fontWeight: 400,
            color: '#fff',
            fontFamily: 'inherit',
            outline: 'none',
            transition: 'border-color 0.2s, background 0.2s',
            caretColor: '#22c55e',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'rgba(34,197,94,0.4)'
            e.target.style.background = 'rgba(34,197,94,0.05)'
          }}
          onBlur={e => {
            e.target.style.borderColor = digits[i] ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.08)'
            e.target.style.background = digits[i] ? 'rgba(34,197,94,0.04)' : 'rgba(255,255,255,0.03)'
          }}
        />
      ))}
    </div>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [step,     setStep]     = useState('email')
  const [email,    setEmail]    = useState('')
  const [otp,      setOtp]      = useState('')
  const [loading,  setLoading]  = useState(false)
  const [cooldown, setCooldown] = useState(0)

  const handleSendOtp = async (e) => {
    e.preventDefault()
    if (!email.trim()) { toast.error('Please enter your email'); return }
    setLoading(true)
    try {
      await authAPI.sendLoginOtp(email.trim().toLowerCase())
      toast.success('OTP sent! Check your inbox.')
      setStep('otp')
      startCooldown()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    if (otp.length < 8) { toast.error('Enter the complete 8-digit OTP'); return }
    setLoading(true)
    try {
      const { data } = await authAPI.login(email, otp)
      console.log('Full response:', data)  // 👈 add this
      const { accessToken, refreshToken, user } = data.data
      login({ accessToken, refreshToken }, user)
      toast.success(`Welcome back, ${user.name}!`)
      const dest = (user.role === 'ADMIN' || user.role === 'SUPERADMIN') ? '/admin' : '/dashboard'
navigate(dest, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
      setOtp('')
    } finally {
      setLoading(false)
    }
  }

  const startCooldown = () => {
    setCooldown(60)
    const t = setInterval(() => setCooldown(c => {
      if (c <= 1) { clearInterval(t); return 0 }
      return c - 1
    }), 1000)
  }

  const handleResend = async () => {
    if (cooldown > 0) return
    setLoading(true)
    try {
      await authAPI.sendLoginOtp(email)
      toast.success('New OTP sent!')
      setOtp('')
      startCooldown()
    } catch { toast.error('Failed to resend') }
    finally { setLoading(false) }
  }

  const s = {
    page: {
      minHeight: '100vh',
      background: '#0a0a0a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 300,
      position: 'relative',
      overflow: 'hidden',
    },
    gridBg: {
      position: 'fixed',
      inset: 0,
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none',
      zIndex: 0,
    },
    glow: {
      position: 'fixed',
      top: '-20%',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '600px',
      height: '400px',
      background: 'radial-gradient(ellipse, rgba(34,197,94,0.06) 0%, transparent 70%)',
      pointerEvents: 'none',
      zIndex: 0,
    },
    container: {
      position: 'relative',
      zIndex: 1,
      width: '100%',
      maxWidth: '360px',
    },
    title: {
      fontSize: '22px',
      fontWeight: 300,
      color: '#fff',
      letterSpacing: '-0.3px',
      marginBottom: '6px',
    },
    subtitle: {
      fontSize: '13px',
      fontWeight: 300,
      color: '#6b7280',
      lineHeight: 1.5,
      marginBottom: '32px',
    },
    label: {
      display: 'block',
      fontSize: '11px',
      fontWeight: 400,
      color: '#6b7280',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      marginBottom: '8px',
    },
    inputWrap: { position: 'relative' },
    icon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#6b7280',
      pointerEvents: 'none',
    },
    input: {
      width: '100%',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px',
      padding: '11px 14px 11px 38px',
      color: '#fff',
      fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 300,
      outline: 'none',
    },
    btnPrimary: {
      width: '100%',
      background: '#22c55e',
      color: '#000',
      border: 'none',
      borderRadius: '8px',
      padding: '11px 20px',
      fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      letterSpacing: '0.01em',
    },
    btnPrimaryDisabled: {
      opacity: 0.45,
      cursor: 'not-allowed',
    },
    banner: {
      background: 'rgba(34,197,94,0.10)',
      border: '1px solid rgba(34,197,94,0.20)',
      borderRadius: '8px',
      padding: '10px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '12px',
      color: '#86efac',
      fontWeight: 300,
    },
    row: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    linkBtn: {
      color: '#22c55e',
      fontSize: '13px',
      fontWeight: 400,
      background: 'none',
      border: 'none',
      fontFamily: "'DM Sans', sans-serif",
      cursor: 'pointer',
    },
    resendBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '12px',
      fontWeight: 400,
      background: 'none',
      border: 'none',
      fontFamily: "'DM Sans', sans-serif",
      cursor: 'pointer',
    },
    footerText: {
      textAlign: 'center',
      color: '#6b7280',
      fontSize: '13px',
      fontWeight: 300,
    },
    spinner: {
      width: '14px',
      height: '14px',
      border: '1.5px solid rgba(0,0,0,0.2)',
      borderTopColor: '#000',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      display: 'inline-block',
    },
  }

  return (
    <>

     <Helmet>
        <title>Login | OpsSafe</title>
        <meta 
          name="description" 
          content="Log in to OpsSafe to manage workflows, track alerts, and monitor your systems securely." 
        />
      </Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@200;300;400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #6b7280; }
      `}</style>

      <div style={s.page}>
        <div style={s.gridBg} />
        <div style={s.glow} />

        <div style={s.container}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>

            <div style={s.title}>
              {step === 'email' ? 'Sign in to your account' : 'Check your email'}
            </div>
            <div style={s.subtitle}>
              {step === 'email'
                ? "Enter your email and we'll send you a secure login code."
                : <>We sent an 8-digit code to <span style={{ color: '#d1d5db', fontWeight: 400 }}>{email}</span></>
              }
            </div>

            <AnimatePresence mode="wait">

              {step === 'email' && (
                <motion.form key="email" {...SLIDE} onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={s.label}>Email address</label>
                    <div style={s.inputWrap}>
                      <Mail size={14} style={s.icon} />
                      <input
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        style={s.input}
                        onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
                        onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    style={{ ...s.btnPrimary, ...(loading ? s.btnPrimaryDisabled : {}) }}
                    disabled={loading}
                  >
                    {loading
                      ? <><span style={s.spinner} /> Sending code...</>
                      : <><span>Send login code</span><ArrowRight size={14} /></>
                    }
                  </button>

                  <p style={s.footerText}>
                    Don't have an account?{' '}
                    <Link to="/register" style={{ color: '#22c55e', textDecoration: 'none' }}>Create one</Link>
                  </p>
                </motion.form>
              )}

              {step === 'otp' && (
                <motion.form key="otp" {...SLIDE} onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  <div style={s.banner}>
                    <CheckCircle2 size={14} style={{ color: '#22c55e', flexShrink: 0 }} />
                    Code sent — check spam if not found
                  </div>

                  <div>
                    <label style={s.label}>Enter 8-digit code</label>
                    <OtpInput value={otp} onChange={setOtp} disabled={loading} />
                  </div>

                  <button
                    type="submit"
                    style={{ ...s.btnPrimary, ...(loading || otp.length < 8 ? s.btnPrimaryDisabled : {}) }}
                    disabled={loading || otp.length < 8}
                  >
                    {loading
                      ? <><span style={s.spinner} /> Verifying...</>
                      : <><span>Verify &amp; Sign in</span><ArrowRight size={14} /></>
                    }
                  </button>

                  <div style={s.row}>
                    <button type="button" style={s.linkBtn} onClick={() => { setStep('email'); setOtp('') }}>
                      ← Change email
                    </button>
                    <button
                      type="button"
                      style={{ ...s.resendBtn, color: cooldown > 0 ? '#6b7280' : '#22c55e', cursor: cooldown > 0 ? 'not-allowed' : 'pointer' }}
                      onClick={handleResend}
                      disabled={cooldown > 0 || loading}
                    >
                      <RefreshCw size={12} />
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                    </button>
                  </div>
                </motion.form>
              )}

            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </>
  )
}