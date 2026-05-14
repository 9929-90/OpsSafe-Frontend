import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle, Clock, XCircle, Activity, RefreshCw,
  ChevronLeft, ChevronRight, Filter, Shield, Zap,
  CheckCircle2, ArrowLeft, Search, X
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Helmet } from 'react-helmet'
import { violationAPI } from '../services/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts'

// ─── Design tokens (matches your system exactly) ──────────────────────────────
const C = {
  bg:        '#0a0a0a',
  bgCard:    'rgba(255,255,255,0.02)',
  bgCard2:   'rgba(255,255,255,0.04)',
  border:    'rgba(255,255,255,0.06)',
  border2:   'rgba(255,255,255,0.1)',
  textPri:   '#e5e7eb',
  textSec:   '#6b7280',
  textHint:  '#374151',
  green:     '#22c55e',
  greenBg:   'rgba(34,197,94,0.08)',
  greenBdr:  'rgba(34,197,94,0.2)',
  amber:     '#f59e0b',
  amberBg:   'rgba(245,158,11,0.08)',
  amberBdr:  'rgba(245,158,11,0.22)',
  red:       '#ef4444',
  redBg:     'rgba(239,68,68,0.08)',
  redBdr:    'rgba(239,68,68,0.22)',
  blue:      '#3b82f6',
  blueBg:    'rgba(59,130,246,0.08)',
  blueBdr:   'rgba(59,130,246,0.22)',
  violet:    '#a78bfa',
  violetBg:  'rgba(167,139,250,0.08)',
  violetBdr: 'rgba(167,139,250,0.22)',
  orange:    '#f97316',
  orangeBg:  'rgba(249,115,22,0.08)',
  orangeBdr: 'rgba(249,115,22,0.22)',
}

// ─── Violation metadata ───────────────────────────────────────────────────────
const VIOLATION_META = {
  MISSED: {
    label: 'Missed Run',
    color: C.amber,
    bg: C.amberBg,
    bdr: C.amberBdr,
    icon: Clock,
    desc: 'Expected run did not start within the grace period',
  },
  DELAYED: {
    label: 'Delayed Run',
    color: C.blue,
    bg: C.blueBg,
    bdr: C.blueBdr,
    icon: Activity,
    desc: 'Run started significantly later than expected',
  },
  SLA_BREACH: {
    label: 'SLA Breach',
    color: C.red,
    bg: C.redBg,
    bdr: C.redBdr,
    icon: XCircle,
    desc: 'Execution duration exceeded the configured SLA',
  },
  STUCK: {
    label: 'Stuck Workflow',
    color: C.violet,
    bg: C.violetBg,
    bdr: C.violetBdr,
    icon: AlertTriangle,
    desc: 'Run has been in RUNNING state past the stuck threshold',
  },
}

const SEVERITY_META = {
  LOW:      { color: C.green,  bg: C.greenBg,  bdr: C.greenBdr  },
  MEDIUM:   { color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr   },
  HIGH:     { color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr  },
  CRITICAL: { color: C.red,    bg: C.redBg,    bdr: C.redBdr    },
}

// ─── Shared atoms ─────────────────────────────────────────────────────────────
const card = {
  background: C.bgCard,
  border: `1px solid ${C.border}`,
  borderRadius: '12px',
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem', color: C.textSec, fontSize: '13px', gap: '8px' }}>
      <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
      Loading…
    </div>
  )
}

function Badge({ children, color, bg, bdr }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      fontSize: '10px', fontWeight: 400,
      padding: '2px 9px', borderRadius: '99px',
      color, background: bg, border: `1px solid ${bdr}`,
    }}>
      {children}
    </span>
  )
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111', border: `1px solid ${C.border2}`, borderRadius: '8px', padding: '10px 14px', fontSize: '12px', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ color: C.textSec, marginBottom: '4px' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.fill || C.green }}>
          {p.name}: <span style={{ color: '#fff' }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Metric card ──────────────────────────────────────────────────────────────
function MetricCard({ label, value, icon: Icon, color, bg, bdr, delay = 0, onClick, active }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      onClick={onClick}
      style={{
        ...card,
        padding: '18px',
        cursor: onClick ? 'pointer' : 'default',
        border: active ? `1px solid ${bdr}` : `1px solid ${C.border}`,
        background: active ? bg : C.bgCard,
        transition: 'all 0.18s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ width: '32px', height: '32px', background: bg, border: `1px solid ${bdr}`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color={color} />
        </div>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 300, color: '#fff', letterSpacing: '-0.5px' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '11px', color: C.textSec, marginTop: '3px' }}>{label}</div>
    </motion.div>
  )
}

// ─── Violation detail drawer ──────────────────────────────────────────────────
function ViolationDrawer({ violation, onClose }) {
  if (!violation) return null
  const meta     = VIOLATION_META[violation.violationType] || {}
  const sevMeta  = SEVERITY_META[violation.severity] || {}
  const Icon     = meta.icon || AlertTriangle

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 300 }}
      />
      <motion.div
        key="drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0,
          width: '420px', background: '#111',
          borderLeft: `1px solid ${C.border2}`,
          zIndex: 301, overflowY: 'auto',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: meta.bg, border: `1px solid ${meta.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={16} color={meta.color} />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#fff' }}>{meta.label}</div>
              <div style={{ fontSize: '11px', color: C.textSec, marginTop: '2px' }}>{meta.desc}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex', padding: '2px', flexShrink: 0 }}>
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Status badges */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Badge color={meta.color} bg={meta.bg} bdr={meta.bdr}>{meta.label}</Badge>
            <Badge color={sevMeta.color} bg={sevMeta.bg} bdr={sevMeta.bdr}>{violation.severity}</Badge>
            {violation.resolvedAt
              ? <Badge color={C.green} bg={C.greenBg} bdr={C.greenBdr}>Resolved</Badge>
              : <Badge color={C.amber} bg={C.amberBg} bdr={C.amberBdr}>Active</Badge>
            }
            {violation.alertSent
              ? <Badge color={C.green} bg={C.greenBg} bdr={C.greenBdr}>Alert sent</Badge>
              : <Badge color={C.textSec} bg="rgba(255,255,255,0.04)" bdr={C.border2}>No alert</Badge>
            }
          </div>

          {/* Key fields */}
          <div style={{ ...card, padding: '14px' }}>
            {[
              ['Violation ID',  violation.id],
              ['Workflow ID',   violation.workflowId],
              ['Run ID',        violation.runId || '—'],
              ['Detected at',   violation.detectedAt ? new Date(violation.detectedAt).toLocaleString() : '—'],
              ['Resolved at',   violation.resolvedAt ? new Date(violation.resolvedAt).toLocaleString() : '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '6px 0', borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontSize: '11px', color: C.textSec, flexShrink: 0 }}>{k}</span>
                <span style={{ fontSize: '11px', color: C.textPri, fontFamily: 'monospace', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Metadata JSONB */}
          {violation.metadata && Object.keys(violation.metadata).length > 0 && (
            <div>
              <div style={{ fontSize: '11px', color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>Metadata</div>
              <div style={{ ...card, padding: '14px' }}>
                {Object.entries(violation.metadata).map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '5px 0', borderBottom: `1px solid rgba(255,255,255,0.03)` }}>
                    <span style={{ fontSize: '11px', color: C.textSec, flexShrink: 0 }}>{k.replace(/_/g, ' ')}</span>
                    <span style={{ fontSize: '11px', color: C.textPri, fontFamily: 'monospace', textAlign: 'right' }}>
                      {typeof v === 'number' && k.includes('ms')
                        ? v >= 60000 ? `${(v / 60000).toFixed(1)}m` : `${(v / 1000).toFixed(2)}s`
                        : String(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── Violations table ─────────────────────────────────────────────────────────
function ViolationsTable({ violations, onSelect }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {['Type', 'Severity', 'Workflow', 'Run', 'Detected', 'Status', ''].map(h => (
              <th key={h} style={{
                textAlign: 'left', padding: '8px 12px',
                fontWeight: 400, color: C.textSec,
                fontSize: '10px', textTransform: 'uppercase',
                letterSpacing: '0.07em', whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {violations.length === 0 && (
            <tr>
              <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: C.textSec, fontSize: '12px' }}>
                <CheckCircle2 size={20} color={C.border} style={{ display: 'block', margin: '0 auto 8px' }} />
                No violations found
              </td>
            </tr>
          )}
          {violations.map((v, i) => {
            const meta    = VIOLATION_META[v.violationType] || {}
            const sevMeta = SEVERITY_META[v.severity] || {}
            const Icon    = meta.icon || AlertTriangle
            return (
              <motion.tr
                key={v.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.025 }}
                style={{ borderBottom: `1px solid rgba(255,255,255,0.03)`, cursor: 'pointer' }}
                onClick={() => onSelect(v)}
              >
                {/* Type */}
                <td style={{ padding: '11px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: meta.bg, border: `1px solid ${meta.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={11} color={meta.color} />
                    </div>
                    <span style={{ color: meta.color, fontSize: '12px' }}>{meta.label}</span>
                  </div>
                </td>
                {/* Severity */}
                <td style={{ padding: '11px 12px' }}>
                  <Badge color={sevMeta.color} bg={sevMeta.bg} bdr={sevMeta.bdr}>
                    {v.severity}
                  </Badge>
                </td>
                {/* Workflow */}
                <td style={{ padding: '11px 12px', color: C.textSec, fontFamily: 'monospace', fontSize: '11px' }}>
                  {v.workflowId?.slice(0, 8)}…
                </td>
                {/* Run */}
                <td style={{ padding: '11px 12px', color: C.textSec, fontFamily: 'monospace', fontSize: '11px' }}>
                  {v.runId ? `${v.runId.slice(0, 8)}…` : '—'}
                </td>
                {/* Detected */}
                <td style={{ padding: '11px 12px', color: C.textSec, fontSize: '11px', whiteSpace: 'nowrap' }}>
                  {v.detectedAt ? new Date(v.detectedAt).toLocaleString() : '—'}
                </td>
                {/* Status */}
                <td style={{ padding: '11px 12px' }}>
                  {v.resolvedAt
                    ? <Badge color={C.green} bg={C.greenBg} bdr={C.greenBdr}>Resolved</Badge>
                    : <Badge color={C.amber} bg={C.amberBg} bdr={C.amberBdr}>Active</Badge>
                  }
                </td>
                {/* Arrow */}
                <td style={{ padding: '11px 12px', color: C.textHint }}>
                  <ChevronRight size={12} />
                </td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ViolationsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // State
  const [violations, setViolations]       = useState([])
  const [summary, setSummary]             = useState(null)
  const [loading, setLoading]             = useState(true)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [page, setPage]                   = useState(0)
  const [totalPages, setTotalPages]       = useState(1)
  const [totalElements, setTotalElements] = useState(0)
  const [selected, setSelected]           = useState(null)
  const [typeFilter, setTypeFilter]       = useState(searchParams.get('type') || '')
  const [resolvedFilter, setResolvedFilter] = useState('')
  const [workflowSearch, setWorkflowSearch] = useState('')

  // Fetch summary metrics
  useEffect(() => {
    setSummaryLoading(true)
    violationAPI.summary()
      .then(({ data }) => setSummary(data?.data ?? data))
      .catch(() => {})
      .finally(() => setSummaryLoading(false))
  }, [])

  // Fetch violations
  const loadViolations = useCallback(() => {
    setLoading(true)
    const params = { page, size: 15, sort: 'detectedAt,desc' }
    if (typeFilter) params.type = typeFilter
    if (resolvedFilter === 'resolved') params.resolved = true
    if (resolvedFilter === 'active') params.resolved = false
    if (workflowSearch) params.workflowId = workflowSearch

    violationAPI.listMine(params)
      .then(({ data }) => {
        const payload = data?.data ?? data
        setViolations(payload?.content ?? [])
        setTotalPages(payload?.totalPages ?? 1)
        setTotalElements(payload?.totalElements ?? 0)
      })
      .catch(() => toast.error('Failed to load violations'))
      .finally(() => setLoading(false))
  }, [page, typeFilter, resolvedFilter, workflowSearch])

  useEffect(() => { loadViolations() }, [loadViolations])

  // Sync type filter to URL param
  useEffect(() => {
    if (typeFilter) setSearchParams({ type: typeFilter })
    else setSearchParams({})
  }, [typeFilter])

  // Chart data from summary
  const chartData = summary
    ? [
        { name: 'Missed',    value: summary.MISSED      || 0, fill: C.amber  },
        { name: 'Delayed',   value: summary.DELAYED     || 0, fill: C.blue   },
        { name: 'SLA Breach',value: summary.SLA_BREACH  || 0, fill: C.red    },
        { name: 'Stuck',     value: summary.STUCK       || 0, fill: C.violet },
      ]
    : []

  const totalViolations = chartData.reduce((sum, d) => sum + d.value, 0)

  const metricCards = [
    { label: 'Total Violations', value: totalViolations,       icon: Shield,        color: C.textPri, bg: 'rgba(255,255,255,0.06)', bdr: C.border2, type: '' },
    { label: 'Missed Runs',      value: summary?.MISSED     ?? '—', icon: Clock,    color: C.amber,   bg: C.amberBg,   bdr: C.amberBdr,   type: 'MISSED'    },
    { label: 'SLA Breaches',     value: summary?.SLA_BREACH ?? '—', icon: XCircle,  color: C.red,     bg: C.redBg,     bdr: C.redBdr,     type: 'SLA_BREACH' },
    { label: 'Delayed Runs',     value: summary?.DELAYED    ?? '—', icon: Activity, color: C.blue,    bg: C.blueBg,    bdr: C.blueBdr,    type: 'DELAYED'   },
    { label: 'Stuck Workflows',  value: summary?.STUCK      ?? '—', icon: AlertTriangle, color: C.violet, bg: C.violetBg, bdr: C.violetBdr, type: 'STUCK'  },
  ]

  return (
    <>
      <Helmet>
        <title>SLA Violations | WorkflowMonitor</title>
        <meta name="description" content="Monitor SLA violations, missed runs, delays, and stuck workflows." />
      </Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@200;300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes spin  { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }
        .vrow:hover { background: rgba(255,255,255,0.025) !important; }
        .recharts-cartesian-axis-tick-value { fill: #4b5563 !important; font-size: 10px !important; font-family: 'DM Sans', sans-serif !important; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        input::placeholder { color: #374151; }
      `}</style>

      <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'DM Sans', sans-serif", color: '#fff', position: 'relative' }}>

        {/* Grid bg */}
        <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0 }} />

        {/* Subtle glow */}
        <div style={{ position: 'fixed', top: '-5%', left: '30%', width: '600px', height: '300px', background: 'radial-gradient(ellipse, rgba(239,68,68,0.04) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

        {/* Navbar */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 10, borderBottom: `1px solid ${C.border}`, background: 'rgba(10,10,10,0.9)', backdropFilter: 'blur(12px)' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 28px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            
              <div style={{ width: '1px', height: '16px', background: C.border }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', background: C.redBg, border: `1px solid ${C.redBdr}`, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={13} color={C.red} />
                </div>
                <span style={{ fontSize: '14px', fontWeight: 400, color: '#fff' }}>SLA Violations</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {/* Live indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: C.redBg, border: `1px solid ${C.redBdr}`, borderRadius: '99px', padding: '3px 10px' }}>
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: C.red, animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: '10px', color: C.red }}>Monitoring</span>
              </div>

              <button onClick={loadViolations} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: C.bgCard2, border: `1px solid ${C.border2}`, borderRadius: '8px', padding: '5px 10px', color: C.textSec, fontSize: '12px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                <RefreshCw size={11} /> Refresh
              </button>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main style={{ position: 'relative', zIndex: 1, maxWidth: '1280px', margin: '0 auto', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div style={{ fontSize: '18px', fontWeight: 300, letterSpacing: '-0.2px' }}>
              SLA Violations
            </div>
            <div style={{ fontSize: '12px', color: C.textSec, marginTop: '3px' }}>
              {summaryLoading ? 'Loading…' : `${totalElements} total violations detected`}
            </div>
          </motion.div>

          {/* Metric cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
            {metricCards.map((m, i) => (
              <MetricCard
                key={m.label}
                label={m.label}
                value={summaryLoading ? '…' : m.value}
                icon={m.icon}
                color={m.color}
                bg={m.bg}
                bdr={m.bdr}
                delay={i * 0.06}
                active={typeFilter === m.type}
                onClick={() => {
                  setTypeFilter(typeFilter === m.type ? '' : m.type)
                  setPage(0)
                }}
              />
            ))}
          </div>

          {/* Chart + filters row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '14px' }}>

            {/* Bar chart */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.3 }} style={{ ...card, padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Violations by type</span>
                <Zap size={11} color={C.textHint} />
              </div>
              {summaryLoading ? <Spinner /> : (
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.025)' }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Count">
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={0.85} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </motion.div>

            {/* Filters panel */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.35 }} style={{ ...card, padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '16px' }}>
                <Filter size={12} color={C.textSec} />
                <span style={{ fontSize: '11px', color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Filters</span>
              </div>

              {/* Type filter */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11px', color: C.textSec, marginBottom: '7px' }}>Violation type</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {[{ value: '', label: 'All' }, ...Object.entries(VIOLATION_META).map(([v, m]) => ({ value: v, label: m.label }))].map(({ value, label }) => (
                    <button key={value} onClick={() => { setTypeFilter(value); setPage(0) }} style={{
                      fontSize: '10px', padding: '3px 9px', borderRadius: '99px', cursor: 'pointer',
                      fontFamily: "'DM Sans', sans-serif",
                      border: `1px solid ${typeFilter === value ? C.greenBdr : C.border}`,
                      background: typeFilter === value ? C.greenBg : 'transparent',
                      color: typeFilter === value ? C.green : C.textSec,
                    }}>{label}</button>
                  ))}
                </div>
              </div>

              {/* Status filter */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11px', color: C.textSec, marginBottom: '7px' }}>Status</div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {[{ value: '', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'resolved', label: 'Resolved' }].map(({ value, label }) => (
                    <button key={value} onClick={() => { setResolvedFilter(value); setPage(0) }} style={{
                      fontSize: '10px', padding: '3px 9px', borderRadius: '99px', cursor: 'pointer',
                      fontFamily: "'DM Sans', sans-serif",
                      border: `1px solid ${resolvedFilter === value ? C.greenBdr : C.border}`,
                      background: resolvedFilter === value ? C.greenBg : 'transparent',
                      color: resolvedFilter === value ? C.green : C.textSec,
                    }}>{label}</button>
                  ))}
                </div>
              </div>

              {/* Workflow ID search */}
              <div>
                <div style={{ fontSize: '11px', color: C.textSec, marginBottom: '7px' }}>Workflow ID</div>
                <div style={{ position: 'relative' }}>
                  <Search size={11} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: C.textSec }} />
                  <input
                    placeholder="Paste workflow UUID…"
                    value={workflowSearch}
                    onChange={e => { setWorkflowSearch(e.target.value); setPage(0) }}
                    style={{
                      width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border2}`,
                      borderRadius: '7px', padding: '6px 9px 6px 28px',
                      color: C.textPri, fontSize: '11px', fontFamily: "'DM Sans', sans-serif",
                      outline: 'none', boxSizing: 'border-box',
                    }}
                  />
                  {workflowSearch && (
                    <button onClick={() => setWorkflowSearch('')} style={{ position: 'absolute', right: '7px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex' }}>
                      <X size={10} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Violations table */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.4 }} style={{ ...card, overflow: 'hidden' }}>

            {/* Table header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={13} color={C.red} />
                <span style={{ fontSize: '13px', fontWeight: 400 }}>
                  Violations
                </span>
                <span style={{ fontSize: '10px', color: C.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: '99px', padding: '1px 7px' }}>
                  {totalElements}
                </span>
              </div>
              {(typeFilter || resolvedFilter || workflowSearch) && (
                <button
                  onClick={() => { setTypeFilter(''); setResolvedFilter(''); setWorkflowSearch(''); setPage(0) }}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: C.textSec, fontFamily: "'DM Sans', sans-serif" }}
                >
                  <X size={10} /> Clear filters
                </button>
              )}
            </div>

            {/* Table */}
            {loading ? <Spinner /> : <ViolationsTable violations={violations} onSelect={setSelected} />}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: `1px solid ${C.border}` }}>
                <span style={{ fontSize: '11px', color: C.textSec }}>
                  Page {page + 1} of {totalPages} · {totalElements} violations
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    style={{ background: C.bgCard2, border: `1px solid ${C.border}`, borderRadius: '7px', padding: '5px 9px', cursor: page === 0 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page === 0 ? 0.4 : 1 }}
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    style={{ background: C.bgCard2, border: `1px solid ${C.border}`, borderRadius: '7px', padding: '5px 9px', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page >= totalPages - 1 ? 0.4 : 1 }}
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>

        </main>
      </div>

      {/* Violation detail drawer */}
      <ViolationDrawer violation={selected} onClose={() => setSelected(null)} />
    </>
  )
}