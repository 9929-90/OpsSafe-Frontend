import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import {
  Activity, Bell, CheckCircle2, Shield, Zap, Clock, BarChart3,
  AlertTriangle, ChevronDown, ArrowRight, Globe, Layers, Lock,
  Play, Slack, Mail, MessageSquare, Star, Menu, X
} from 'lucide-react'
import { Helmet } from 'react-helmet'



/* ─── Google Fonts ─── */
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,200;9..40,300;9..40,400;9..40,500;9..40,600&display=swap');`

/* ─── Data ─── */
const NAV_LINKS = ['Features', 'Pricing', 'Insights', 'Docs']



const FEATURES = [
  { icon: Activity,      title: 'Real-Time Run Tracking',    desc: 'Monitor every workflow execution with millisecond precision via start/end webhooks. Full run history, duration stats, and multi-workflow support built in.' },
  { icon: AlertTriangle, title: 'Failure & Timeout Detection', desc: 'Catch failed runs, silent errors, and timed-out workflows the instant they happen — before they cascade into bigger problems.' },
  { icon: Clock,         title: 'SLA & Delay Monitoring',    desc: 'Set per-workflow SLA thresholds. Detect missed schedules, cron drift, and slow runs the moment they breach your limits.' },
  { icon: Shield,        title: 'Data Validation Rules',     desc: 'Define output schemas, null-field checks, and threshold rules. Know when your data is wrong, not just when your workflow breaks.' },
  { icon: Bell,          title: 'Multi-Channel Alerting',    desc: 'Email and Slack notifications with smart throttle controls — so your team stays informed without drowning in noise.' },
  { icon: BarChart3,     title: 'Usage & Billing Dashboard', desc: 'Track workflows, alert rules, daily runs, and integrations against your plan limits — all in one clear, real-time dashboard.' },
]

const PRICING = [
  {
    tier: 'Basic',
    price: '₹0',
    period: '/month',
    tag: 'Free forever',
    color: '#6b7280',
    features: [
      '3–5 workflows',
      'Start/end tracking',
      'Email alerts',
      '7-day log retention',
      'Basic alerting',
    ],
  },
  {
    tier: 'Starter',
    price: '₹999',
    period: '/month',
    tag: 'Most popular',
    color: '#3b82f6',
    features: [
      '10–20 workflows',
      'Failure + delay detection',
      'Slack alerts',
      '30-day log retention',
      'SLA monitoring',
      'Up to 5 alert rules',
      '3 integrations',
    ],
  },
  {
    tier: 'Pro',
    price: '₹4,999',
    period: '/month',
    tag: '⭐ Best value',
    color: '#22c55e',
    features: [
      'Unlimited workflows',
      'Data validation rules',
      'WhatsApp + Slack alerts',
      'Custom rule engine',
      '90-day log retention',
      'SLA monitoring',
      'Unlimited integrations',
    ],
    highlight: true,
  },
  {
    tier: 'Business',
    price: '₹12,000',
    period: '/month',
    tag: 'Teams',
    color: '#a855f7',
    features: [
      'Unlimited everything',
      'RBAC + team access',
      'Priority alerts',
      'Custom SLA monitoring',
      '1-year log retention',
      'API integrations',
      'Dedicated support',
    ],
  },
]

const BLOGS = [
  {
    tag: 'Engineering',
    date: 'Apr 2025',
    title: 'Why Silent Failures Kill Your Automation Stack',
    excerpt: 'A workflow finishes with exit code 0, your dashboard goes green — but the data was silently corrupted. Here\'s how to catch what success logs hide.',
    read: '5 min read',
  },
  {
    tag: 'Product',
    date: 'Mar 2025',
    title: 'SLA Monitoring for n8n Workflows: A Practical Guide',
    excerpt: 'Execution time variance, missed cron windows, and retry storms — we walk through real patterns and how OpsSafe\'s rule engine handles each.',
    read: '8 min read',
  },
  {
    tag: 'Operations',
    date: 'Mar 2025',
    title: 'The Real Cost of an Unmonitored Automation',
    excerpt: 'Across 200+ teams, unmonitored workflows cost on average 4.2 engineering hours per incident. The math for a monitoring layer is simple.',
    read: '4 min read',
  },
]

const TESTIMONIALS = [
  { name: 'Rohan Mehta', role: 'CTO, Fintrakt', stars: 5, text: 'We had 3 "invisible" failures per week eating into our SLA. OpsSafe caught the first one within 6 hours of setup. Genuinely impressed.' },
  { name: 'Sneha Agarwal', role: 'Head of Ops, ShipNow', stars: 5, text: 'The WhatsApp alerts are a lifesaver. Our ops team doesn\'t live in Slack — now they get paged instantly wherever they are.' },
  { name: 'Arjun Nair', role: 'Lead Engineer, DataBridge', stars: 5, text: 'Data validation rules alone saved us from a corrupted CRM sync that would\'ve taken days to untangle. Worth every rupee.' },
  { name: 'Priya Joshi', role: 'Founder, Automate.in', stars: 5, text: 'I\'ve tried 4 monitoring tools for n8n. Nothing else gives you the workflow health score and the failure timeline together. OpsSafe is the one.' },
]

const PARTNERS = ['Salesforce', 'n8n', 'Slack', 'HubSpot', 'Notion', 'Airtable', 'Zapier', 'Stripe']

const FAQS = [
  { q: 'How does OpsSafe connect to my n8n instance?', a: 'OpsSafe uses start/end webhooks that you add to any n8n workflow in under 2 minutes. No plugins, no code changes — just a webhook node at the start and end.' },
  { q: 'What counts as a "workflow" for billing purposes?', a: 'Any distinct automation job you track. A single n8n workflow is one tracked workflow. You can have multiple environments (staging/prod) without it counting double.' },
  { q: 'Can I set different SLAs per workflow?', a: 'Yes — the rule engine is per-workflow. Set timeout thresholds, frequency windows, and data validation rules independently for each automation.' },
  { q: 'How fast are the alerts?', a: 'Typically under 30 seconds from detection to notification. For critical workflows you can configure P0 escalation paths that bypass throttling entirely.' },
  { q: 'Is there a self-hosted / on-premise option?', a: 'Yes, available on the Enterprise plan with dedicated infrastructure, custom integrations, and a white-label option.' },
]



/* ─── Sub-components ─── */

function Dot({ style }) {
  return <span style={{ width: 6, height: 6, borderRadius: '50%', display: 'inline-block', ...style }} />
}

function Tag({ children, color = '#22c55e' }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase',
      color, background: `${color}18`, border: `1px solid ${color}30`,
      borderRadius: 99, padding: '3px 10px',
    }}>{children}</span>
  )
}

/* 3-D tilt card */
function TiltCard({ children, style }) {
  const ref = useRef(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  const onMove = e => {
    const r = ref.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14
    const y = ((e.clientY - r.top) / r.height - 0.5) * -14
    setTilt({ x, y })
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHovered(false) }}
      animate={{ rotateX: tilt.y, rotateY: tilt.x, scale: hovered ? 1.02 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{ transformStyle: 'preserve-3d', ...style }}
    >
      {children}
    </motion.div>
  )
}

/* Animated counter */
function Counter({ target, suffix = '', duration = 2000 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(timer) }
      else setVal(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target, duration])

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>
}

/* FAQ item */
function FAQItem({ q, a, idx }) {
  const [open, setOpen] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ delay: idx * 0.07 }}
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}
    >
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', background: 'none', border: 'none', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 0', fontFamily: "'DM Sans', sans-serif",
          textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 400, color: '#e5e7eb' }}>{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDown size={16} color="#6b7280" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.7, paddingBottom: 20 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ─── Main Component ─── */
export default function Home() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  /* ─── Styles ─── */
  const s = {
    page: {
      background: '#0a0a0a',
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 300,
      color: '#fff',
      overflowX: 'hidden',
      position: 'relative',
    },
    gridBg: {
      position: 'fixed', inset: 0,
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),' +
        'linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      pointerEvents: 'none', zIndex: 0,
    },

    /* NAV */
    nav: {
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      transition: 'background 0.3s, border-color 0.3s, backdrop-filter 0.3s',
      background: scrolled ? 'rgba(10,10,10,0.92)' : 'transparent',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
      backdropFilter: scrolled ? 'blur(14px)' : 'none',
    },
    navInner: {
      maxWidth: 1280, margin: '0 auto', padding: '0 28px',
      height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    },
    logoBox: {
      width: 30, height: 30, background: '#22c55e', borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 0 20px rgba(34,197,94,0.3)',
      flexShrink: 0,
    },
    logoText: {
      fontSize: 15, fontWeight: 500, color: '#fff', letterSpacing: '-0.3px',
    },
    navLinks: {
      display: 'flex', alignItems: 'center', gap: 2,
    },
    navLink: {
      background: 'none', border: 'none', cursor: 'pointer',
      fontSize: 13, fontWeight: 300, color: '#9ca3af',
      padding: '6px 14px', borderRadius: 7,
      fontFamily: "'DM Sans', sans-serif",
      transition: 'color 0.2s',
    },
    ctaRow: { display: 'flex', alignItems: 'center', gap: 8 },
    btnOutline: {
      background: 'none', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 8, padding: '7px 16px', fontSize: 12, fontWeight: 400,
      color: '#d1d5db', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
      transition: 'border-color 0.2s, color 0.2s',
    },
    btnGreen: {
      background: '#22c55e', border: 'none',
      borderRadius: 8, padding: '7px 18px', fontSize: 12, fontWeight: 500,
      color: '#0a0a0a', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
      boxShadow: '0 0 16px rgba(34,197,94,0.25)',
      transition: 'opacity 0.2s',
    },

    /* HERO */
    hero: {
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      textAlign: 'center',
      padding: '120px 28px 80px',
      position: 'relative', overflow: 'hidden',
    },
    heroGlow: {
      position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
      width: 800, height: 500,
      background: 'radial-gradient(ellipse, rgba(34,197,94,0.07) 0%, transparent 65%)',
      pointerEvents: 'none',
    },
    heroBadge: {
      display: 'inline-flex', alignItems: 'center', gap: 7,
      background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.2)',
      borderRadius: 99, padding: '5px 14px', marginBottom: 28,
    },
    h1: {
      fontSize: 'clamp(40px, 6vw, 80px)',
      fontFamily: "'DM Sans', sans-serif",
      fontWeight: 200, lineHeight: 1.08, letterSpacing: '-1.5px',
      color: '#fff', marginBottom: 22,
    },
    heroSub: {
      fontSize: 'clamp(14px, 1.5vw, 17px)', fontWeight: 300, color: '#6b7280',
      maxWidth: 540, margin: '0 auto 36px', lineHeight: 1.65,
    },
    heroBtns: { display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', flexWrap: 'wrap' },
    heroPrimaryBtn: {
      display: 'flex', alignItems: 'center', gap: 8,
      background: '#22c55e', color: '#0a0a0a',
      border: 'none', borderRadius: 10, padding: '12px 28px',
      fontSize: 13, fontWeight: 500, cursor: 'pointer',
      fontFamily: "'DM Sans', sans-serif",
      boxShadow: '0 0 32px rgba(34,197,94,0.3)',
    },
    heroSecBtn: {
      display: 'flex', alignItems: 'center', gap: 8,
      background: 'rgba(255,255,255,0.04)', color: '#d1d5db',
      border: '1px solid rgba(255,255,255,0.09)', borderRadius: 10, padding: '12px 28px',
      fontSize: 13, fontWeight: 300, cursor: 'pointer',
      fontFamily: "'DM Sans', sans-serif",
    },

    /* 3-D DASHBOARD PREVIEW */
    dashPreview: {
      marginTop: 64, width: '100%', maxWidth: 900,
      perspective: 1200,
    },
    dashCard: {
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 16, overflow: 'hidden',
      boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(34,197,94,0.06)',
    },
    dashBar: {
      display: 'flex', alignItems: 'center', gap: 6, padding: '12px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      background: 'rgba(255,255,255,0.015)',
    },

    /* SECTION */
    section: { padding: '100px 28px', position: 'relative', zIndex: 1 },
    container: { maxWidth: 1180, margin: '0 auto' },
    eyebrow: {
      fontSize: 11, fontWeight: 400, letterSpacing: '0.12em', textTransform: 'uppercase',
      color: '#22c55e', marginBottom: 12,
    },
    h2: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: 'clamp(28px, 3.5vw, 48px)', fontWeight: 200, lineHeight: 1.15,
      letterSpacing: '-1.5px', color: '#fff',
    },
    sectionSub: { fontSize: 14, color: '#6b7280', lineHeight: 1.7, maxWidth: 520, marginTop: 12 },

    /* CARD */
    card: {
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 14, padding: 24,
      transition: 'border-color 0.3s',
    },
  }

  /* ─── Render ─── */
  return (
    <>

      <Helmet>
        <title>OpsSafe | Workflow Automation & Monitoring Platform</title>
        <meta 
          name="description" 
          content="OpsSafe helps you automate workflows, monitor system health, and manage alerts in one secure platform." 
        />
      </Helmet>

      <style>{`
        ${FONT_IMPORT}
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #0a0a0a; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        .nav-link:hover { color: #e5e7eb !important; }
        .btn-outline:hover { border-color: rgba(255,255,255,0.2) !important; color: #fff !important; }
      `}</style>

      <div style={s.page}>
        <div style={s.gridBg} />

        {/* ── NAV ── */}
        <nav style={s.nav}>
          <div style={s.navInner}>
            {/* Logo text only */}
            <span style={{ ...s.logoText, fontSize: 17, letterSpacing: '-0.4px' }}>OpsSafe</span>

            {/* CTAs */}
            <div style={s.ctaRow}>
              <button className="btn-outline" style={s.btnOutline} onClick={() => navigate('/login')}>Log in</button>
              <button style={s.btnGreen} onClick={() => navigate('/register')}>Start free →</button>
            </div>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section ref={heroRef} style={s.hero}>
          <div style={s.heroGlow} />

          <motion.div style={{ y: heroY, opacity: heroOpacity, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Badge */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              style={s.heroBadge}>
              <Dot style={{ background: '#22c55e', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 11, fontWeight: 400, color: '#22c55e' }}>Monitoring 10+ workflows live</span>
            </motion.div>

            {/* H1 */}
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.08 }}
              style={s.h1}>
              Never lose visibility<br />
              <span style={{ color: '#22c55e' }}>over your automations.</span>
            </motion.h1>

            {/* Subheading */}
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.16 }}
              style={s.heroSub}>
              OpsSafe monitors your n8n workflows, APIs, and scripts in real time — detecting failures, delays, and data issues before they impact your business.
            </motion.p>

            {/* Buttons */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.22 }}
              style={s.heroBtns}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={s.heroPrimaryBtn} onClick={() => navigate('/register')}>
                Get started free
                <ArrowRight size={14} />
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={s.heroSecBtn}>
                <Play size={13} />
                Watch 2-min demo
              </motion.button>
            </motion.div>

            {/* Social proof row */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
              style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
              {[['10', 'workflows monitored'], ['99.0%', 'uptime SLA'], ['< 30s', 'alert latency']].map(([val, label]) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 500, color: '#fff', letterSpacing: '-0.4px' }}>{val}</div>
                  <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </motion.div>

            {/* 3-D Dashboard card */}
            <motion.div
              initial={{ opacity: 0, y: 40, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ ...s.dashPreview, position: 'relative' }}
            >
              {/* Gradient overlay at bottom */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: 120,
                background: 'linear-gradient(transparent, #0a0a0a)',
                zIndex: 2, borderRadius: '0 0 16px 16px', pointerEvents: 'none',
              }} />

              <TiltCard style={s.dashCard}>
                {/* Window chrome */}
                <div style={s.dashBar}>
                  {['#ef4444', '#f59e0b', '#22c55e'].map(c => (
                    <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.7 }} />
                  ))}
                  <span style={{ flex: 1, textAlign: 'center', fontSize: 11, color: '#374151' }}>OpsSafe — Workflow Monitor</span>
                </div>

                {/* Fake dashboard content */}
                <div style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                  {[
                    { label: 'Active Workflows', val: '24', delta: '+3' },
                    { label: 'Success Rate', val: '98.4%', delta: '+0.2%' },
                    { label: 'Alerts Today', val: '7', delta: '-2' },
                    { label: 'Avg Response', val: '1.2s', delta: '-0.3s' },
                  ].map(m => (
                    <div key={m.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 14 }}>
                      <div style={{ fontSize: 18, fontWeight: 300, color: '#fff' }}>{m.val}</div>
                      <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>{m.label}</div>
                      <div style={{ fontSize: 10, color: '#22c55e', marginTop: 6 }}>{m.delta}</div>
                    </div>
                  ))}
                </div>

                {/* Fake chart bars */}
                <div style={{ padding: '0 20px 20px', display: 'flex', alignItems: 'flex-end', gap: 4, height: 80 }}>
                  {[30,55,40,70,60,80,52,65,45,72,58,85].map((h, i) => (
                    <div key={i} style={{ flex: 1, background: `rgba(34,197,94,${0.15 + (h/100)*0.45})`, borderRadius: '3px 3px 0 0', height: `${h}%` }} />
                  ))}
                </div>

                {/* Scanning line */}
                <div style={{ position: 'relative', overflow: 'hidden', height: 2 }}>
                  <div style={{
                    position: 'absolute', left: 0, right: 0, height: 1,
                    background: 'linear-gradient(90deg, transparent, #22c55e, transparent)',
                    animation: 'scan 3s linear infinite',
                  }} />
                </div>

                {/* Workflow rows */}
                <div style={{ padding: '0 20px 20px' }}>
                  {[
                    { name: 'CRM Sync — Salesforce', status: 'healthy', t: '0.8s' },
                    { name: 'Invoice Generator', status: 'healthy', t: '1.2s' },
                    { name: 'Lead Enrichment', status: 'warning', t: '4.1s' },
                  ].map(w => (
                    <div key={w.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Dot style={{ background: w.status === 'healthy' ? '#22c55e' : '#f59e0b' }} />
                        <span style={{ fontSize: 11, color: '#d1d5db', fontWeight: 300 }}>{w.name}</span>
                      </div>
                      <span style={{ fontSize: 10, color: '#6b7280' }}>{w.t}</span>
                    </div>
                  ))}
                </div>
              </TiltCard>
            </motion.div>
          </motion.div>
        </section>

        {/* ── STATS BAND ── */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '32px 28px', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, textAlign: 'center' }}>
            {[
              { val: 0, suf: '+', label: 'Workflows Monitored' },
              { val: 0, suf: '%', label: 'Uptime SLA' },
              { val: 0, suf: '+', label: 'Teams Onboarded' },
              { val: 0, suf: '+', label: 'Failures Caught Weekly' },
            ].map(stat => (
              <motion.div key={stat.label}
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.4 }}>
                <div style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 300, color: '#fff', fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.5px' }}>
                  <Counter target={stat.val} suffix={stat.suf} />
                </div>
                <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── FEATURES ── */}
        <section style={s.section} id="features">
          <div style={s.container}>
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={s.eyebrow}>Platform Capabilities</div>
              <h2 style={s.h2}>Everything your team needs<br />to own reliability.</h2>
              <p style={s.sectionSub}>From execution tracking to data validation — OpsSafe covers every layer of your automation stack.</p>
            </motion.div>

            <div style={{ marginTop: 52, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
              {FEATURES.map((f, i) => {
                const Icon = f.icon
                return (
                  <motion.div key={f.title}
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.07 }}
                    whileHover={{ borderColor: 'rgba(34,197,94,0.2)', y: -2 }}
                    style={{ ...s.card, cursor: 'default' }}
                  >
                    <div style={{ width: 36, height: 36, background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                      <Icon size={15} color="#22c55e" />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 400, color: '#e5e7eb', marginBottom: 8 }}>{f.title}</div>
                    <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.65 }}>{f.desc}</div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ── PRICING ── */}
        <section style={{ ...s.section, background: 'rgba(255,255,255,0.012)' }} id="pricing">
          <div style={s.container}>
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center' }}>
              <div style={s.eyebrow}>Pricing</div>
              <h2 style={s.h2}>Pay as your automations grow.</h2>
              <p style={{ ...s.sectionSub, margin: '12px auto 0', textAlign: 'center' }}>All plans include a 14-day free trial. No credit card required.</p>
            </motion.div>

            <div style={{ marginTop: 52, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
              {PRICING.map((p, i) => (
                <motion.div key={p.tier}
                  initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  style={{
                    ...s.card,
                    border: p.highlight ? `1px solid ${p.color}40` : '1px solid rgba(255,255,255,0.07)',
                    background: p.highlight ? `rgba(${p.color === '#a855f7' ? '168,85,247' : '34,197,94'},.04)` : 'rgba(255,255,255,0.025)',
                    position: 'relative', overflow: 'hidden',
                  }}
                >
                  {p.highlight && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${p.color}, transparent)` }} />
                  )}
                  <Tag color={p.color}>{p.tag}</Tag>
                  <div style={{ fontSize: 16, fontWeight: 400, color: '#fff', marginTop: 16, marginBottom: 4 }}>{p.tier}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 20 }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 32, fontWeight: 300, color: '#fff' }}>{p.price}</span>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>{p.period}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
                    {p.features.map(f => (
                      <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12, color: '#9ca3af' }}>
                        <CheckCircle2 size={12} color={p.color} style={{ marginTop: 1, flexShrink: 0 }} />
                        {f}
                      </div>
                    ))}
                  </div>
                  <motion.button
                    whileHover={{ opacity: 0.85 }} whileTap={{ scale: 0.97 }}
                    onClick={() => navigate('/register')}
                    style={{
                      width: '100%', border: p.highlight ? 'none' : '1px solid rgba(255,255,255,0.09)',
                      background: p.highlight ? p.color : 'rgba(255,255,255,0.04)',
                      color: p.highlight ? '#0a0a0a' : '#d1d5db',
                      borderRadius: 8, padding: '9px 0', fontSize: 12, fontWeight: p.highlight ? 500 : 400,
                      cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    Get started
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── INSIGHTS / BLOG ── */}
        <section style={s.section} id="insights">
          <div style={s.container}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 48 }}>
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <div style={s.eyebrow}>Insights</div>
                <h2 style={s.h2}>From the monitoring<br />trenches.</h2>
              </motion.div>
              <motion.button
                initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                style={{ ...s.btnOutline, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                View all articles <ArrowRight size={12} />
              </motion.button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
              {BLOGS.map((b, i) => (
                <motion.div key={b.title}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4, borderColor: 'rgba(34,197,94,0.15)' }}
                  style={{ ...s.card, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
                >
                  {/* Color band */}
                  <div style={{ height: 3, borderRadius: '6px 6px 0 0', background: i === 0 ? '#22c55e' : i === 1 ? '#3b82f6' : '#a855f7', margin: '-24px -24px 20px', position: 'relative', top: 0 }} />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <Tag color={i === 0 ? '#22c55e' : i === 1 ? '#3b82f6' : '#a855f7'}>{b.tag}</Tag>
                    <span style={{ fontSize: 10, color: '#4b5563' }}>{b.date}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 400, color: '#e5e7eb', lineHeight: 1.45, marginBottom: 12, flex: 1 }}>{b.title}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.65, marginBottom: 20 }}>{b.excerpt}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#374151' }}>
                    <Clock size={10} />
                    {b.read}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section style={{ ...s.section, background: 'rgba(255,255,255,0.01)', overflow: 'hidden' }}>
          <div style={s.container}>
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 52 }}>
              <div style={s.eyebrow}>Testimonials</div>
              <h2 style={s.h2}>Trusted by engineering teams<br />shipping mission-critical automations.</h2>
            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
              {TESTIMONIALS.map((t, i) => (
                <motion.div key={t.name}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  style={{ ...s.card }}
                >
                  <div style={{ display: 'flex', gap: 2, marginBottom: 16 }}>
                    {Array(t.stars).fill(0).map((_, j) => (
                      <Star key={j} size={11} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ fontSize: 14, color: '#d1d5db', lineHeight: 1.7, marginBottom: 20, fontWeight: 300 }}>
                    "{t.text}"
                  </p>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#fff' }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{t.role}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PARTNERS ── */}
        <section style={{ ...s.section, padding: '60px 28px' }}>
          <div style={s.container}>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 11, color: '#4b5563', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Integrates with your stack</div>
            </motion.div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {PARTNERS.map((p, i) => (
                <motion.div key={p}
                  initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                  whileHover={{ borderColor: 'rgba(34,197,94,0.2)', color: '#d1d5db' }}
                  style={{
                    ...s.card, padding: '10px 20px', fontSize: 12, fontWeight: 400,
                    color: '#6b7280', cursor: 'default',
                    display: 'flex', alignItems: 'center', gap: 7,
                    transition: 'border-color 0.2s, color 0.2s',
                  }}
                >
                  <Globe size={11} />
                  {p}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section style={{ ...s.section, background: 'rgba(255,255,255,0.01)' }} id="faq">
          <div style={{ ...s.container, maxWidth: 720 }}>
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 52 }}>
              <div style={s.eyebrow}>FAQ</div>
              <h2 style={s.h2}>Questions we actually get asked.</h2>
            </motion.div>

            <div>
              {FAQS.map((f, i) => <FAQItem key={f.q} q={f.q} a={f.a} idx={i} />)}
            </div>
          </div>
        </section>

        {/* ── CTA BAND ── */}
        <section style={{ padding: '80px 28px', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(34,197,94,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ maxWidth: 580, margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ ...s.h2, marginBottom: 16 }}>Start monitoring in<br /><span style={{ color: '#22c55e' }}>under 5 minutes.</span></h2>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 32, lineHeight: 1.7 }}>Add two webhook nodes to any n8n workflow and OpsSafe handles the rest — tracking, alerting, and dashboards included.</p>
            <motion.button
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/register')}
              style={{ ...s.heroPrimaryBtn, margin: '0 auto', fontSize: 14, padding: '13px 32px' }}
            >
              Create free account <ArrowRight size={14} />
            </motion.button>
          </motion.div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '60px 28px 32px', position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: 1180, margin: '0 auto' }}>
            {/* Big logo */}
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              style={{ marginBottom: 48 }}>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 'clamp(60px, 10vw, 120px)', fontWeight: 200, color: 'rgba(255,255,255,0.04)', letterSpacing: '-2px', lineHeight: 1, userSelect: 'none' }}>
                OpsSafe
              </div>
            </motion.div>

            {/* Footer grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <div style={s.logoBox}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: '#fff' }}>OpsSafe</span>
                </div>
                <p style={{ fontSize: 12, color: '#4b5563', lineHeight: 1.7, maxWidth: 240 }}>
                  Real-time monitoring for automation workflows. Catch failures before they cost you.
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
                  {[Mail, Slack, MessageSquare].map((Icon, j) => (
                    <div key={j} style={{ width: 30, height: 30, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <Icon size={12} color="#6b7280" />
                    </div>
                  ))}
                </div>
              </div>

              {[
                { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Status'] },
                { title: 'Developers', links: ['Docs', 'API Reference', 'Webhooks', 'SDKs'] },
                { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
              ].map(col => (
                <div key={col.title}>
                  <div style={{ fontSize: 11, fontWeight: 500, color: '#fff', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>{col.title}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {col.links.map(l => (
                      <span key={l} style={{ fontSize: 12, color: '#4b5563', cursor: 'pointer', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.target.style.color = '#9ca3af'}
                        onMouseLeave={e => e.target.style.color = '#4b5563'}
                      >{l}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom bar */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontSize: 11, color: '#374151' }}>© 2025 OpsSafe. All rights reserved.</span>
              <div style={{ display: 'flex', gap: 20 }}>
  {[
    { label: 'Privacy',  path: '/privacy'  },
    { label: 'Terms',    path: '/terms'    },
    { label: 'Security', path: '/security' },
  ].map(l => (
    <span
      key={l.label}
      onClick={() => navigate(l.path)}
      style={{ fontSize: 11, color: '#374151', cursor: 'pointer' }}
    >
      {l.label}
    </span>
  ))}
</div>
            </div>
          </div>
        </footer>

      </div>
    </>
  )
}