import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, User, Phone, Globe, MapPin, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react'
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

const STEPS = ['Details', 'Verify', 'Done']

function StepIndicator({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '28px' }}>
      {STEPS.map((label, i) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: i <= current ? '#22c55e' : '#374151' }}>
            <div style={{
              width: '22px', height: '22px', borderRadius: '50%',
              border: `1.5px solid ${i < current ? '#22c55e' : i === current ? '#22c55e' : '#374151'}`,
              background: i < current ? '#22c55e' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '10px', fontWeight: 500,
              color: i < current ? '#000' : i === current ? '#22c55e' : '#374151',
              transition: 'all 0.3s',
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: '11px', fontWeight: 400, letterSpacing: '0.04em', color: i <= current ? '#22c55e' : '#374151' }}>
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{ width: '24px', height: '1px', background: i < current ? '#22c55e' : '#1f2937' }} />
          )}
        </div>
      ))}
    </div>
  )
}

function OtpInput({ value, onChange, disabled }) {
  const digits = value.padEnd(8, '').split('')

  const handleChange = (e, idx) => {
    const char = e.target.value.replace(/\D/g, '').slice(-1)
    const arr = value.padEnd(8, '').split('')
    arr[idx] = char
    onChange(arr.join('').trimEnd())
    if (char && idx < 7) document.getElementById(`rotp-${idx + 1}`)?.focus()
  }

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0)
      document.getElementById(`rotp-${idx - 1}`)?.focus()
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8)
    onChange(text)
    document.getElementById(`rotp-${Math.min(text.length, 7)}`)?.focus()
  }

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <input
          key={i}
          id={`rotp-${i}`}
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

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [step,     setStep]     = useState(0)
  const [loading,  setLoading]  = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [otp,      setOtp]      = useState('')

  const [form, setForm] = useState({
    name: '', email: '', phoneNumber: '',
    country: '', state: '', district: '',
  })

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const startCooldown = () => {
    setCooldown(60)
    const t = setInterval(() => setCooldown(c => { if (c <= 1) { clearInterval(t); return 0 } return c - 1 }), 1000)
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    const { name, email, phoneNumber, country, state, district } = form
    if (!name || !email || !phoneNumber || !country || !state || !district) {
      toast.error('Please fill in all fields'); return
    }
    setLoading(true)
    try {
      await authAPI.sendRegistrationOtp(email.trim().toLowerCase())
      toast.success('Verification code sent to your email!')
      setStep(1)
      startCooldown()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (otp.length < 8) { toast.error('Enter the complete 8-digit code'); return }
    setLoading(true)
    try {
      const { data } = await authAPI.register({ ...form, email: form.email.trim().toLowerCase(), otp })
      const { accessToken, refreshToken, user } = data.data
      login({ accessToken, refreshToken }, user)
      setStep(2)
      toast.success('Account created successfully!')
      const dest = (user.role === 'ADMIN' || user.role === 'SUPERADMIN') ? '/admin' : '/dashboard'
setTimeout(() => navigate(dest, { replace: true }), 1800)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
      setOtp('')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return
    setLoading(true)
    try {
      await authAPI.sendRegistrationOtp(form.email)
      toast.success('New code sent!')
      setOtp('')
      startCooldown()
    } catch { toast.error('Failed to resend') }
    finally { setLoading(false) }
  }

  const s = {
    page: {
      height: '100vh',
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
      position: 'fixed', inset: 0,
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none', zIndex: 0,
    },
    glow: {
      position: 'fixed', top: '-20%', left: '50%', transform: 'translateX(-50%)',
      width: '600px', height: '400px',
      background: 'radial-gradient(ellipse, rgba(34,197,94,0.06) 0%, transparent 70%)',
      pointerEvents: 'none', zIndex: 0,
    },
    container: { position: 'relative', zIndex: 1, width: '100%', maxWidth: '620px' },
    title: { fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.3px', marginBottom: '6px' },
    subtitle: { fontSize: '13px', fontWeight: 300, color: '#6b7280', lineHeight: 1.5, marginBottom: '32px' },
    label: {
      display: 'block', fontSize: '11px', fontWeight: 400, color: '#6b7280',
      letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px',
    },
    inputWrap: { position: 'relative' },
    icon: { position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', pointerEvents: 'none' },
    input: {
      width: '100%', background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
      padding: '11px 14px 11px 38px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none',
    },
    inputSm: {
      width: '100%', background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
      padding: '11px 14px 11px 34px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none',
    },
    btnPrimary: {
      width: '100%', background: '#22c55e', color: '#000', border: 'none',
      borderRadius: '8px', padding: '11px 20px', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 500, cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    },
    btnDisabled: { opacity: 0.45, cursor: 'not-allowed' },
    banner: {
      background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.20)',
      borderRadius: '8px', padding: '10px 14px', display: 'flex', alignItems: 'flex-start',
      gap: '10px', fontSize: '12px', color: '#86efac', fontWeight: 300,
    },
    row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    linkBtn: {
      color: '#22c55e', fontSize: '13px', fontWeight: 400,
      background: 'none', border: 'none', fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
    },
    resendBtn: {
      display: 'flex', alignItems: 'center', gap: '6px',
      fontSize: '12px', fontWeight: 400, background: 'none', border: 'none',
      fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
    },
    footerText: { textAlign: 'center', color: '#6b7280', fontSize: '13px', fontWeight: 300 },
    spinner: {
      width: '14px', height: '14px',
      border: '1.5px solid rgba(0,0,0,0.2)', borderTopColor: '#000',
      borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block',
    },
  }

  const focusIn  = e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')
  const focusOut = e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')

  return (
    <>

     <Helmet>
        <title>Register | OpsSafe</title>
        <meta 
          name="description" 
          content="Create your OpsSafe account to start automating workflows and monitoring your infrastructure." 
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

            <div style={s.title}>Create your account</div>
            <div style={s.subtitle}>Start monitoring your workflows in minutes. No credit card required.</div>

            <StepIndicator current={step} />

            <AnimatePresence mode="wait">

              {/* ── Step 0: Details ── */}
              {step === 0 && (
                <motion.form key="details" {...SLIDE} onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

                  {/* Row 1: Name + Email */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={s.label}>Full name</label>
                      <div style={s.inputWrap}>
                        <User size={14} style={s.icon} />
                        <input type="text" placeholder="John Smith" value={form.name} onChange={set('name')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required autoFocus />
                      </div>
                    </div>
                    <div>
                      <label style={s.label}>Email address</label>
                      <div style={s.inputWrap}>
                        <Mail size={14} style={s.icon} />
                        <input type="email" placeholder="you@company.com" value={form.email} onChange={set('email')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Phone + Country */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={s.label}>Phone number</label>
                      <div style={s.inputWrap}>
                        <Phone size={14} style={s.icon} />
                        <input type="tel" placeholder="+91 98765 43210" value={form.phoneNumber} onChange={set('phoneNumber')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required />
                      </div>
                    </div>
                    <div>
                      <label style={s.label}>Country</label>
                      <div style={s.inputWrap}>
                        <Globe size={14} style={s.icon} />
                        <input type="text" placeholder="India" value={form.country} onChange={set('country')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: State + District */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={s.label}>State</label>
                      <div style={s.inputWrap}>
                        <MapPin size={14} style={s.icon} />
                        <input type="text" placeholder="Rajasthan" value={form.state} onChange={set('state')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required />
                      </div>
                    </div>
                    <div>
                      <label style={s.label}>District</label>
                      <div style={s.inputWrap}>
                        <MapPin size={14} style={s.icon} />
                        <input type="text" placeholder="Jaipur" value={form.district} onChange={set('district')}
                          style={s.input} onFocus={focusIn} onBlur={focusOut} required />
                      </div>
                    </div>
                  </div>

                  <button type="submit" style={{ ...s.btnPrimary, ...(loading ? s.btnDisabled : {}) }} disabled={loading}>
                    {loading
                      ? <><span style={s.spinner} /> Sending code...</>
                      : <><span>Send verification code</span><ArrowRight size={14} /></>
                    }
                  </button>

                  <p style={s.footerText}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: '#22c55e', textDecoration: 'none' }}>Sign in</Link>
                  </p>
                </motion.form>
              )}

              {/* ── Step 1: OTP ── */}
              {step === 1 && (
                <motion.form key="otp" {...SLIDE} onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  <div style={s.banner}>
                    <CheckCircle2 size={14} style={{ color: '#22c55e', flexShrink: 0, marginTop: '1px' }} />
                    <div>
                      <div style={{ fontWeight: 400, marginBottom: '2px' }}>Code sent!</div>
                      <div style={{ color: '#9ca3af' }}>
                        Check <span style={{ color: '#d1d5db' }}>{form.email}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={s.label}>Enter 8-digit verification code</label>
                    <OtpInput value={otp} onChange={setOtp} disabled={loading} />
                  </div>

                  <button
                    type="submit"
                    style={{ ...s.btnPrimary, ...(loading || otp.length < 8 ? s.btnDisabled : {}) }}
                    disabled={loading || otp.length < 8}
                  >
                    {loading
                      ? <><span style={s.spinner} /> Creating account...</>
                      : <><span>Create account</span><ArrowRight size={14} /></>
                    }
                  </button>

                  <div style={s.row}>
                    <button type="button" style={s.linkBtn} onClick={() => { setStep(0); setOtp('') }}>
                      ← Edit details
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

              {/* ── Step 2: Success ── */}
              {step === 2 && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ padding: '32px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px' }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    style={{
                      width: '56px', height: '56px',
                      background: 'rgba(34,197,94,0.10)',
                      border: '1.5px solid rgba(34,197,94,0.3)',
                      borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <CheckCircle2 size={26} style={{ color: '#22c55e' }} />
                  </motion.div>

                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 300, color: '#fff', marginBottom: '6px' }}>
                      Welcome, {form.name.split(' ')[0]}!
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b7280' }}>
                      Your account is ready. Redirecting to dashboard...
                    </div>
                  </div>

                  <div style={{ width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', height: '2px', overflow: 'hidden', marginTop: '8px' }}>
                    <motion.div
                      style={{ height: '100%', background: '#22c55e', borderRadius: '99px' }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.8, ease: 'linear' }}
                    />
                  </div>
                </motion.div>
              )}

            </AnimatePresence>

            {step < 2 && (
              <p style={{ textAlign: 'center', color: '#374151', fontSize: '12px', marginTop: '20px', fontWeight: 300 }}>
                By registering, you agree to our{' '}
                <span style={{ color: '#4b5563', cursor: 'pointer' }}>Terms of Service</span>
                {' & '}
                <span style={{ color: '#4b5563', cursor: 'pointer' }}>Privacy Policy</span>
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </>
  )
}