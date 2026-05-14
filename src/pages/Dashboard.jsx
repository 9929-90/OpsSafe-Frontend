import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Activity, Bell, CheckCircle2, Clock,
  BarChart3, RefreshCw, LayoutGrid, Plus,
  TrendingUp, ChevronRight, Settings,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { workflowAPI, workflowRunAPI } from '../services/api'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, BarChart, Bar
} from 'recharts'
import { Helmet } from 'react-helmet'
import WorkflowObservabilityPanel from './WorkflowObservabilityPanel'
import DashboardViolationsSummary from './DashboardViolationsSummary'

// ─── Design tokens ────────────────────────────────────────────────────────────
const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  amber:    '#f59e0b',
  red:      '#ef4444',
  card:     'rgba(255,255,255,0.025)',
  cardBdr:  'rgba(255,255,255,0.07)',
  divider:  'rgba(255,255,255,0.05)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  textHint: '#374151',
  font:     "'DM Sans', sans-serif",
}

const STATUS_COLOR = {
  ACTIVE:   G.green,
  INACTIVE: G.amber,
  ARCHIVED: G.textSec,
  FAILED:   G.red,
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111', border: `1px solid ${G.cardBdr}`, borderRadius: '8px', padding: '10px 14px', fontSize: '12px', fontFamily: G.font }}>
      <div style={{ color: G.textSec, marginBottom: '5px' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color || G.green }}>
          {p.name}: <span style={{ color: '#fff' }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Metric card ──────────────────────────────────────────────────────────────
function MetricCard({ label, value, icon: Icon, delay = 0, accent = G.green }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      style={{
        background: G.card, border: `1px solid ${G.cardBdr}`,
        borderRadius: '12px', padding: '18px 20px',
      }}
    >
      <div style={{ marginBottom: '14px' }}>
        <div style={{ width: '34px', height: '34px', background: `${accent}12`, border: `1px solid ${accent}28`, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={15} color={accent} />
        </div>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 300, color: G.textPri, letterSpacing: '-0.5px', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '11px', color: G.textSec, marginTop: '5px', fontWeight: 400 }}>{label}</div>
    </motion.div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon size={13} color={G.green} />
        <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>{title}</span>
      </div>
      {action}
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate()

  const [workflows,        setWorkflows]        = useState([])
  const [runChartData,     setRunChartData]     = useState([])
  const [statusChart,      setStatusChart]      = useState([])
  const [metrics,          setMetrics]          = useState({ active: 0, total: 0, successRate: '—', avgDuration: '—' })
  const [loadingWorkflows, setLoadingWorkflows] = useState(true)

  // Workflows
  useEffect(() => {
    setLoadingWorkflows(true)
    workflowAPI.list({ page: 0, size: 6, sort: 'createdAt,desc' })
      .then(({ data }) => {
        const p = data?.data ?? data
        const content = p?.content ?? []
        setWorkflows(content)
        setMetrics(prev => ({ ...prev, active: content.filter(w => w.status === 'ACTIVE').length, total: p?.totalElements ?? content.length }))
      })
      .catch(() => {})
      .finally(() => setLoadingWorkflows(false))
  }, [])

  // Runs chart
  useEffect(() => {
    const fetchRuns = async () => {
      try {
        const wfRes     = await workflowAPI.list({ page: 0, size: 1 })
        const wfPayload = wfRes.data?.data ?? wfRes.data
        const wfList    = wfPayload?.content ?? []
        if (!wfList.length) return

        const runRes     = await workflowRunAPI.list(wfList[0].id, { page: 0, size: 60, sort: 'startedAt,desc' })
        const runPayload = runRes.data?.data ?? runRes.data
        const runs       = runPayload?.content ?? []

        const buckets = {}
        runs.forEach(r => {
          if (!r.startedAt) return
          const d     = new Date(r.startedAt)
          const label = `${String(d.getHours()).padStart(2, '0')}:00`
          buckets[label] = (buckets[label] || 0) + 1
        })
        setRunChartData(
          Object.entries(buckets)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([time, runs]) => ({ time, runs }))
        )

        const statusMap = { SUCCESS: 0, FAILED: 0, RUNNING: 0, TIMED_OUT: 0 }
        runs.forEach(r => { if (r.status in statusMap) statusMap[r.status]++ })
        setStatusChart(Object.entries(statusMap).map(([name, value]) => ({ name: name.charAt(0) + name.slice(1).toLowerCase().replace('_', ' '), value })))

        const total      = runs.length
        const successful = runs.filter(r => r.status === 'SUCCESS').length
        const successRate = total > 0 ? `${((successful / total) * 100).toFixed(1)}%` : '—'
        const durations   = runs.filter(r => r.durationSeconds != null).map(r => r.durationSeconds)
        const avgSec      = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : null
        const avgDuration = avgSec != null ? (avgSec < 60 ? `${avgSec.toFixed(1)}s` : `${(avgSec / 60).toFixed(1)}m`) : '—'
        setMetrics(prev => ({ ...prev, successRate, avgDuration }))
      } catch { /* silent */ }
    }
    fetchRuns()
  }, [])

  return (
    <>
      <Helmet>
        <title>Dashboard | OpsSafe</title>
        <meta name="description" content="Real-time workflow monitoring dashboard." />
      </Helmet>

      <style>{`
        .recharts-cartesian-axis-tick-value { fill: ${G.textHint} !important; font-size: 10px !important; font-family: 'DM Sans', sans-serif !important; }
        .recharts-tooltip-cursor { fill: rgba(255,255,255,0.02) !important; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Metric cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          <MetricCard label="Active Workflows" value={metrics.active}      icon={Activity}     delay={0}    />
          <MetricCard label="Total Workflows"  value={metrics.total}       icon={BarChart3}    delay={0.05} />
          <MetricCard label="Success Rate"     value={metrics.successRate} icon={CheckCircle2} delay={0.1}  />
          <MetricCard label="Avg Duration"     value={metrics.avgDuration} icon={Clock}        delay={0.15} />
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '12px' }}>

          {/* Area chart */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '20px' }}>
            <SectionHeader icon={TrendingUp} title="Run activity · by hour" action={<RefreshCw size={11} color={G.textHint} />} />
            {runChartData.length === 0 ? (
              <div style={{ height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: G.textSec, fontSize: '12px' }}>No run data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={130}>
                <AreaChart data={runChartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor={G.green} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={G.green} stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="time"  tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis               tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} />
                  <Area type="monotone" dataKey="runs" stroke={G.green} strokeWidth={1.5} fill="url(#areaG)" dot={false} name="Runs" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          {/* Status bar chart */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '20px' }}>
            <SectionHeader icon={BarChart3} title="Run status" />
            {statusChart.length === 0 ? (
              <div style={{ height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: G.textSec, fontSize: '12px' }}>No data</div>
            ) : (
              <ResponsiveContainer width="100%" height={130}>
                <BarChart data={statusChart} margin={{ top: 4, right: 4, left: -28, bottom: 0 }} barSize={16}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="value" name="Count" fill={G.green} radius={[3, 3, 0, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </motion.div>
        </div>

        {/* Recent workflows */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', overflow: 'hidden' }}>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: `1px solid ${G.divider}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LayoutGrid size={13} color={G.green} />
              <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Recent Workflows</span>
            </div>
            <button onClick={() => navigate('/workflows')} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: G.textSec, fontSize: '11px', fontFamily: G.font }}>
              <Settings size={10} /> Manage
            </button>
          </div>

          {/* Table header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 80px 36px', padding: '8px 20px', borderBottom: `1px solid ${G.divider}` }}>
            {['Workflow', 'Trigger', 'Status', ''].map(h => (
              <span key={h} style={{ fontSize: '10px', color: G.textSec, textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 400 }}>{h}</span>
            ))}
          </div>

          {loadingWorkflows ? (
            <div style={{ padding: '32px', textAlign: 'center', fontSize: '12px', color: G.textSec }}>Loading…</div>
          ) : workflows.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', fontSize: '12px', color: G.textSec }}>No workflows yet.</div>
          ) : workflows.map((wf, i) => (
            <motion.div
              key={wf.id}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 + i * 0.04 }}
              onClick={() => navigate(`/workflows/${wf.id}`)}
              style={{
                display: 'grid', gridTemplateColumns: '1fr 100px 80px 36px', alignItems: 'center',
                padding: '11px 20px',
                borderBottom: i < workflows.length - 1 ? `1px solid ${G.divider}` : 'none',
                cursor: 'pointer', transition: 'background 0.12s',
              }}
              whileHover={{ background: 'rgba(255,255,255,0.02)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: STATUS_COLOR[wf.status] ?? G.textSec, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 300, color: G.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wf.name}</div>
                  {wf.description && <div style={{ fontSize: '11px', color: G.textSec, marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wf.description.slice(0, 48)}</div>}
                </div>
              </div>
              <span style={{ fontSize: '11px', color: G.textSec }}>{wf.triggerType ?? wf.trigger_type ?? '—'}</span>
              <span style={{
                display: 'inline-flex', width: 'fit-content',
                fontSize: '10px', padding: '2px 9px', borderRadius: '99px',
                color: STATUS_COLOR[wf.status] ?? G.textSec,
                background: `${STATUS_COLOR[wf.status] ?? G.textSec}15`,
                border: `1px solid ${STATUS_COLOR[wf.status] ?? G.textSec}28`,
              }}>{wf.status}</span>
              <ChevronRight size={12} color={G.textHint} />
            </motion.div>
          ))}

          <div style={{ padding: '11px 20px', borderTop: `1px solid ${G.divider}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => navigate('/workflows')} style={{ background: 'none', border: 'none', color: G.green, fontSize: '12px', fontFamily: G.font }}>
              View all →
            </button>
            <button onClick={() => navigate('/alerts')} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: G.textSec, fontSize: '11px', fontFamily: G.font }}>
              <Bell size={10} /> Manage alerts
            </button>
          </div>
        </motion.div>

        {/* Observability panel */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <WorkflowObservabilityPanel title="Live Observability" />
        </motion.div>

        {/* Violations summary */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <DashboardViolationsSummary />
        </motion.div>

      </div>
    </>
  )
}