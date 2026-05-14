/**
 * WorkflowObservabilityPanel
 * ─────────────────────────
 * Drop-in component for Dashboard.jsx and AdminPanel.jsx.
 *
 * Usage:
 *   import WorkflowObservabilityPanel from './components/WorkflowObservabilityPanel'
 *   <WorkflowObservabilityPanel />
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, CheckCircle2, XCircle, AlertTriangle, Clock,
  RefreshCw, ChevronLeft, ChevronRight, Zap, TrendingUp,
  TrendingDown, Minus, BarChart3, Shield, Timer
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts'
import { Helmet } from 'react-helmet'
import axios from 'axios'

// ─── API ──────────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const dashApi = axios.create({ baseURL: API_BASE, timeout: 15000 })
dashApi.interceptors.request.use(cfg => {
  const token = localStorage.getItem('accessToken')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// ─── Design tokens (matches existing UI) ─────────────────────────────────────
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
  amberBg:   'rgba(245,158,11,0.1)',
  amberBdr:  'rgba(245,158,11,0.25)',
  red:       '#ef4444',
  redBg:     'rgba(239,68,68,0.1)',
  redBdr:    'rgba(239,68,68,0.25)',
  blue:      '#3b82f6',
  blueBg:    'rgba(59,130,246,0.1)',
  blueBdr:   'rgba(59,130,246,0.25)',
}

const card = {
  background:   C.bgCard,
  border:       `1px solid ${C.border}`,
  borderRadius: '12px',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(val, decimals = 1) {
  if (val == null) return '—'
  if (typeof val === 'number') return Number.isInteger(val) ? val.toLocaleString() : val.toFixed(decimals)
  return val
}

function fmtDuration(seconds) {
  if (seconds == null) return '—'
  if (seconds < 60) return `${seconds.toFixed(1)}s`
  return `${(seconds / 60).toFixed(1)}m`
}

function timeAgo(iso) {
  if (!iso) return '—'
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60)  return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function statusColor(status) {
  if (!status) return C.textSec
  const s = status.toUpperCase()
  if (s === 'SUCCESS')  return C.green
  if (s === 'RUNNING')  return C.blue
  if (s === 'FAILED' || s === 'TIMED_OUT') return C.red
  return C.amber
}

function statusBg(status) {
  if (!status) return 'rgba(255,255,255,0.05)'
  const s = status.toUpperCase()
  if (s === 'SUCCESS')  return C.greenBg
  if (s === 'RUNNING')  return C.blueBg
  if (s === 'FAILED' || s === 'TIMED_OUT') return C.redBg
  return C.amberBg
}

// ─── Shared atoms ─────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <p style={{ fontSize: '11px', fontWeight: 400, color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
      {children}
    </p>
  )
}

function Spinner({ size = 14 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '2rem', color: C.textSec, fontSize: '12px' }}>
      <RefreshCw size={size} style={{ animation: 'obs-spin 1s linear infinite' }} />
      Loading…
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '2rem', color: C.textSec, fontSize: '12px' }}>
      <AlertTriangle size={18} color={C.red} />
      <span style={{ color: C.red }}>{message}</span>
      {onRetry && (
        <button onClick={onRetry} style={{ background: C.redBg, border: `1px solid ${C.redBdr}`, borderRadius: '7px', padding: '5px 12px', color: C.red, fontSize: '12px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          Retry
        </button>
      )}
    </div>
  )
}

function Tooltip2({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111', border: `1px solid ${C.border2}`, borderRadius: '8px', padding: '10px 14px', fontSize: '12px', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ color: C.textSec, marginBottom: '4px' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color || C.green, marginBottom: '2px' }}>
          {p.name}: <span style={{ color: '#fff' }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Delta badge ──────────────────────────────────────────────────────────────
function DeltaBadge({ value, invert = false }) {
  if (value == null) return null
  const positive = invert ? value < 0 : value >= 0
  const Icon = value === 0 ? Minus : value > 0 ? TrendingUp : TrendingDown
  const color = positive ? C.green : C.red
  const bg    = positive ? C.greenBg : C.redBg
  const bdr   = positive ? C.greenBdr : C.redBdr
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: bg, border: `1px solid ${bdr}`, color }}>
      <Icon size={9} />
      {Math.abs(value).toFixed(1)}%
    </span>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onPrev, onNext }) {
  if (totalPages <= 1) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', paddingTop: '10px', borderTop: `1px solid ${C.border}` }}>
      <span style={{ fontSize: '11px', color: C.textSec }}>Page {page + 1} / {totalPages}</span>
      <button onClick={onPrev} disabled={page === 0}
        style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page === 0 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page === 0 ? 0.4 : 1 }}>
        <ChevronLeft size={12} />
      </button>
      <button onClick={onNext} disabled={page >= totalPages - 1}
        style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page >= totalPages - 1 ? 0.4 : 1 }}>
        <ChevronRight size={12} />
      </button>
    </div>
  )
}

// ─── Metric card ──────────────────────────────────────────────────────────────
function MetricCard({ icon: Icon, label, value, sub, color = C.green, bg = C.greenBg, bdr = C.greenBdr, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      style={{ ...card, padding: '18px' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: bg, border: `1px solid ${bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={14} color={color} />
        </div>
      </div>
      <div style={{ fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '11px', color: C.textSec, marginTop: '4px' }}>{label}</div>
      {sub && <div style={{ fontSize: '10px', color: C.textHint, marginTop: '2px' }}>{sub}</div>}
    </motion.div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── PANEL SECTIONS ───────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Overview metrics ─────────────────────────────────────────────────────────
function OverviewSection() {
  const [data, setData]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await dashApi.get('/dashboard/overview')
      setData(res.data?.data ?? res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load overview')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <Spinner />
  if (error)   return <ErrorState message={error} onRetry={load} />
  if (!data)   return null

  const metrics = [
    { icon: Activity,     label: 'Total Workflows',  value: fmt(data.totalWorkflows),   sub: `${fmt(data.activeWorkflows)} active`,     color: C.blue,  bg: C.blueBg,  bdr: C.blueBdr  },
    { icon: CheckCircle2, label: 'Success Rate',      value: `${fmt(data.successRate)}%`, sub: `${fmt(data.successfulRuns)} successful`, color: C.green, bg: C.greenBg, bdr: C.greenBdr },
    { icon: XCircle,      label: 'Failed Runs',       value: fmt(data.failedRuns),        sub: `of ${fmt(data.totalRuns)} total`,         color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
    { icon: Timer,        label: 'Avg Duration',      value: fmtDuration(data.avgDurationSeconds), sub: 'per run',                      color: C.amber, bg: C.amberBg, bdr: C.amberBdr },
    { icon: Zap,          label: 'SLA Breached',      value: fmt(data.slaBreachedCount),  sub: 'total breaches',                         color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
    { icon: Clock,        label: 'Running Now',       value: fmt(data.runningRuns),       sub: 'active executions',                      color: C.blue,  bg: C.blueBg,  bdr: C.blueBdr  },
  ]

  // build mini chart data from the available stats
  const chartData = [
    { label: 'Success',  value: data.successfulRuns  || 0 },
    { label: 'Running',  value: data.runningRuns     || 0 },
    { label: 'Failed',   value: data.failedRuns      || 0 },
    { label: 'SLA Fail', value: data.slaBreachedCount || 0 },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
        {metrics.map((m, i) => <MetricCard key={m.label} {...m} delay={i * 0.05} />)}
      </div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
        style={{ ...card, padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <SectionLabel>Run status breakdown</SectionLabel>
          <span style={{ fontSize: '10px', color: C.textHint }}>all time</span>
        </div>
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={chartData} margin={{ top: 2, right: 4, left: -28, bottom: 0 }} barSize={18}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: C.textSec }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 10, fill: C.textSec }} tickLine={false} axisLine={false} />
            <Tooltip content={<Tooltip2 />} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Count"
              fill={C.green}
              label={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}

// ─── Workflow Health table ────────────────────────────────────────────────────
function WorkflowHealthSection() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [page, setPage]       = useState(0)
  const [selected, setSelected] = useState(null)  // workflow UUID for drill-down

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
const res = await dashApi.get('/dashboard/workflows', { params: { page, size: 8, sort: 'created_at,desc'} })
      setData(res.data?.data ?? res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load workflow health')
    } finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  if (selected) return <WorkflowRunsSection workflowId={selected} onBack={() => setSelected(null)} />

  return (
    <div style={{ ...card, padding: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '12px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart3 size={13} color={C.green} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>Workflow Health</span>
          {data && <span style={{ fontSize: '10px', color: C.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: '99px', padding: '1px 7px' }}>{data.totalElements ?? '—'} total</span>}
        </div>
        <button onClick={load} title="Refresh" style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex' }}>
          <RefreshCw size={12} />
        </button>
      </div>

      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={load} /> : !data?.content?.length ? (
        <div style={{ padding: '24px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>No workflows found.</div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {['Workflow', 'Status', 'Runs', 'Success Rate', 'Avg Duration', 'SLA Breached', 'Last Run', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '7px 10px', fontWeight: 400, color: C.textSec, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.content.map((wf, i) => (
                  <motion.tr key={wf.workflowId}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    style={{ borderBottom: `1px solid rgba(255,255,255,0.04)` }}
                  >
                    <td style={{ padding: '10px 10px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 400, color: C.textPri }}>{wf.name}</div>
                      <div style={{ fontSize: '10px', color: C.textSec, marginTop: '1px', fontFamily: 'monospace' }}>{wf.workflowId?.slice(0, 8)}…</div>
                    </td>
                    <td style={{ padding: '10px 10px' }}>
                      <span style={{ fontSize: '10px', padding: '2px 9px', borderRadius: '99px', background: wf.status === 'ACTIVE' ? C.greenBg : 'rgba(255,255,255,0.05)', border: `1px solid ${wf.status === 'ACTIVE' ? C.greenBdr : C.border}`, color: wf.status === 'ACTIVE' ? C.green : C.textSec }}>
                        {wf.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textPri }}>{fmt(wf.totalRuns)}</td>
                    <td style={{ padding: '10px 10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '50px', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(wf.successRate, 100)}%`, height: '100%', borderRadius: '2px', background: wf.successRate >= 90 ? C.green : wf.successRate >= 60 ? C.amber : C.red }} />
                        </div>
                        <span style={{ color: wf.successRate >= 90 ? C.green : wf.successRate >= 60 ? C.amber : C.red, fontSize: '11px' }}>{fmt(wf.successRate)}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textSec }}>{fmtDuration(wf.avgDurationSeconds)}</td>
                    <td style={{ padding: '10px 10px' }}>
                      {wf.slaBreachedCount > 0
                        ? <span style={{ color: C.red, fontSize: '11px' }}>{fmt(wf.slaBreachedCount)}</span>
                        : <span style={{ color: C.textHint, fontSize: '11px' }}>0</span>
                      }
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textSec, fontSize: '11px', whiteSpace: 'nowrap' }}>
                      {timeAgo(wf.lastRunAt)}
                      {wf.lastRunFailed && <span style={{ marginLeft: '6px', color: C.red, fontSize: '10px' }}>● failed</span>}
                    </td>
                    <td style={{ padding: '10px 10px' }}>
                      <button onClick={() => setSelected(wf.workflowId)}
                        style={{ background: C.bgCard2, border: `1px solid ${C.border2}`, borderRadius: '6px', padding: '3px 10px', color: C.textPri, fontSize: '11px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Runs <ChevronRight size={10} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '10px' }}>
            <Pagination page={page} totalPages={data.totalPages ?? 1} onPrev={() => setPage(p => Math.max(0, p - 1))} onNext={() => setPage(p => p + 1)} />
          </div>
        </>
      )}
    </div>
  )
}

// ─── Workflow Runs drill-down ─────────────────────────────────────────────────
function WorkflowRunsSection({ workflowId, onBack }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [page, setPage]       = useState(0)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await dashApi.get(`/dashboard/workflows/${workflowId}/runs`, { params: { page, size: 10, sort: 'startedAt,desc' } })
      setData(res.data?.data ?? res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load runs')
    } finally { setLoading(false) }
  }, [workflowId, page])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ ...card, padding: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '12px', borderBottom: `1px solid ${C.border}` }}>
        <button onClick={onBack} style={{ background: C.bgCard2, border: `1px solid ${C.border}`, borderRadius: '7px', padding: '5px 10px', color: C.textSec, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontFamily: "'DM Sans', sans-serif" }}>
          <ChevronLeft size={12} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={13} color={C.green} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>Run History</span>
          <span style={{ fontSize: '10px', color: C.textSec, fontFamily: 'monospace' }}>{workflowId.slice(0, 12)}…</span>
        </div>
      </div>

      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={load} /> : !data?.content?.length ? (
        <div style={{ padding: '24px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>No runs found for this workflow.</div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {['Run ID', 'Status', 'Started', 'Duration', 'SLA', 'External ID'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '7px 10px', fontWeight: 400, color: C.textSec, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.content.map((run, i) => (
                  <motion.tr key={run.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    style={{ borderBottom: `1px solid rgba(255,255,255,0.04)` }}
                  >
                    <td style={{ padding: '10px 10px', fontFamily: 'monospace', fontSize: '11px', color: C.textSec }}>{run.id?.slice(0, 8)}…</td>
                    <td style={{ padding: '10px 10px' }}>
                      <span style={{ fontSize: '10px', padding: '2px 9px', borderRadius: '99px', background: statusBg(run.status), color: statusColor(run.status), border: `1px solid ${statusColor(run.status)}33` }}>
                        {run.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textSec, fontSize: '11px', whiteSpace: 'nowrap' }}>
                      {run.startedAt ? new Date(run.startedAt).toLocaleString() : '—'}
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textSec }}>{fmtDuration(run.durationSeconds)}</td>
                    <td style={{ padding: '10px 10px' }}>
                      {run.slaBreached
                        ? <span style={{ color: C.red, fontSize: '11px' }}>⚠ Breached</span>
                        : <span style={{ color: C.textHint, fontSize: '11px' }}>OK</span>
                      }
                    </td>
                    <td style={{ padding: '10px 10px', color: C.textSec, fontFamily: 'monospace', fontSize: '11px' }}>{run.externalRunId || '—'}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '10px' }}>
            <Pagination page={page} totalPages={data.totalPages ?? 1} onPrev={() => setPage(p => Math.max(0, p - 1))} onNext={() => setPage(p => p + 1)} />
          </div>
        </>
      )}
    </div>
  )
}

// ─── Failure Insights ─────────────────────────────────────────────────────────
function FailureInsightsSection() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await dashApi.get('/dashboard/failures', { params: { size: 5 } })
      setData(res.data?.data ?? res.data)
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load failure insights')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const topChart = data?.topFailingWorkflows?.map(w => ({
    name: w.workflowName?.slice(0, 16) + (w.workflowName?.length > 16 ? '…' : ''),
    failures: w.failureCount,
    rate: Number((w.failureRate || 0).toFixed(1)),
  })) || []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Aggregate cards */}
      {!loading && !error && data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
          {[
            { icon: XCircle,      label: 'Total Failures',  value: fmt(data.totalFailures),   color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
            { icon: Clock,        label: 'Timed Out',       value: fmt(data.timedOutCount),   color: C.amber, bg: C.amberBg, bdr: C.amberBdr },
            { icon: Shield,       label: 'SLA Breached',    value: fmt(data.slaBreachedCount),color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
            { icon: TrendingDown, label: 'Failure Rate',    value: `${fmt(data.failureRate)}%`,color: data.failureRate > 20 ? C.red : C.amber, bg: data.failureRate > 20 ? C.redBg : C.amberBg, bdr: data.failureRate > 20 ? C.redBdr : C.amberBdr },
          ].map((m, i) => <MetricCard key={m.label} {...m} delay={i * 0.05} />)}
        </div>
      )}

      {/* Top failing workflows */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        style={{ ...card, padding: '18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <SectionLabel>Top failing workflows</SectionLabel>
          <button onClick={load} title="Refresh" style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex' }}>
            <RefreshCw size={11} />
          </button>
        </div>
        {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={load} /> : topChart.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>🎉 No failures detected.</div>
        ) : (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={topChart} margin={{ top: 2, right: 4, left: -24, bottom: 0 }} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: C.textSec }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.textSec }} tickLine={false} axisLine={false} />
              <Tooltip content={<Tooltip2 />} />
              <Bar dataKey="failures" fill={C.red} radius={[3, 3, 0, 0]} name="Failures" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Recent failures table */}
      {!loading && !error && data?.recentFailures?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          style={{ ...card, padding: '18px' }}>
          <div style={{ marginBottom: '12px', paddingBottom: '10px', borderBottom: `1px solid ${C.border}` }}>
            <SectionLabel>Recent failures</SectionLabel>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {['Workflow', 'Status', 'Started', 'SLA'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '6px 10px', fontWeight: 400, color: C.textSec, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentFailures.map((f, i) => (
                  <tr key={f.runId} style={{ borderBottom: `1px solid rgba(255,255,255,0.04)` }}>
                    <td style={{ padding: '9px 10px', color: C.textPri }}>{f.workflowName}</td>
                    <td style={{ padding: '9px 10px' }}>
                      <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: C.redBg, color: C.red, border: `1px solid ${C.redBdr}` }}>{f.status}</span>
                    </td>
                    <td style={{ padding: '9px 10px', color: C.textSec, fontSize: '11px', whiteSpace: 'nowrap' }}>
                      {f.startedAt ? new Date(f.startedAt).toLocaleString() : '—'}
                    </td>
                    <td style={{ padding: '9px 10px' }}>
                      {f.slaBreached
                        ? <span style={{ color: C.red, fontSize: '11px' }}>⚠ Yes</span>
                        : <span style={{ color: C.textHint, fontSize: '11px' }}>—</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

const TABS = [
  { id: 'overview',  label: 'Overview',   icon: Activity     },
  { id: 'health',    label: 'Health',     icon: TrendingUp   },
  { id: 'failures',  label: 'Failures',   icon: AlertTriangle },
]

export default function WorkflowObservabilityPanel({ title = 'Observability', showHelmet = false }) {
  const [tab, setTab] = useState('overview')

  return (
    <>
      {showHelmet && (
        <Helmet>
          <title>Observability | OpsSafe</title>
          <meta name="description" content="Monitor workflow health, run history, and failure insights." />
        </Helmet>
      )}

      <style>{`
        @keyframes obs-spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Panel header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <p style={{ margin: 0, fontSize: '17px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px', fontFamily: "'DM Sans', sans-serif" }}>{title}</p>
            <p style={{ margin: '3px 0 0', fontSize: '12px', color: C.textSec, fontFamily: "'DM Sans', sans-serif" }}>
              Live metrics, workflow health &amp; failure analysis.
            </p>
          </div>

          {/* Tab switcher */}
          <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${C.border}`, borderRadius: '10px', padding: '3px' }}>
            {TABS.map(t => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '5px 12px', borderRadius: '8px', fontSize: '12px',
                    fontFamily: "'DM Sans', sans-serif", fontWeight: 400, cursor: 'pointer',
                    border: active ? `1px solid ${C.greenBdr}` : '1px solid transparent',
                    background: active ? C.greenBg : 'none',
                    color: active ? C.green : C.textSec,
                    transition: 'all 0.15s',
                  }}>
                  <Icon size={11} />
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {tab === 'overview'  && <OverviewSection />}
            {tab === 'health'    && <WorkflowHealthSection />}
            {tab === 'failures'  && <FailureInsightsSection />}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  )
}