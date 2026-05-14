import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, CheckCircle2, XCircle, Clock, AlertCircle,
  Activity, ChevronDown, RefreshCw, Edit2, Save, X,
  Zap, Shield, RotateCcw, Play, Square,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { workflowAPI, workflowRunAPI } from '../services/api'
import { Helmet } from 'react-helmet'
  import WorkflowViolationsMini from './WorkflowViolationsMini'



const fonts = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@200;300;400;500&display=swap');`

// ─── Status mappings ──────────────────────────────────────────────────────────
const RUN_STATUS = {
  RUNNING:   { color: '#38bdf8', bg: 'rgba(56,189,248,0.10)',  border: 'rgba(56,189,248,0.20)',  label: 'Running'  },
  SUCCESS:   { color: '#22c55e', bg: 'rgba(34,197,94,0.10)',   border: 'rgba(34,197,94,0.20)',   label: 'Success'  },
  FAILED:    { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',   border: 'rgba(239,68,68,0.20)',   label: 'Failed'   },
  TIMED_OUT: { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)',  border: 'rgba(245,158,11,0.20)',  label: 'Timed out'},
  CANCELLED: { color: '#6b7280', bg: 'rgba(107,114,128,0.10)', border: 'rgba(107,114,128,0.20)', label: 'Cancelled'},
}

const WF_STATUS = {
  ACTIVE:   { color: '#22c55e', label: 'Active'   },
  INACTIVE: { color: '#6b7280', label: 'Inactive' },
  PAUSED:   { color: '#f59e0b', label: 'Paused'   },
}

const TRIGGER_META = {
  WEBHOOK:  { label: 'Webhook',  color: '#818cf8' },
  SCHEDULE: { label: 'Schedule', color: '#38bdf8' },
  MANUAL:   { label: 'Manual',   color: '#a78bfa' },
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function Spinner({ size = 14, color = '#22c55e' }) {
  return (
    <span style={{
      width: size, height: size,
      border: '1.5px solid rgba(255,255,255,0.1)',
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      display: 'inline-block', flexShrink: 0,
    }} />
  )
}

function Badge({ status, map }) {
  const m = map[status] || { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', border: 'rgba(107,114,128,0.2)', label: status }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      background: m.bg, border: `1px solid ${m.border}`,
      borderRadius: '20px', padding: '3px 10px',
      fontSize: '11px', fontWeight: 400, color: m.color, whiteSpace: 'nowrap',
    }}>
      {m.label}
    </span>
  )
}

function fmtDuration(ms) {
  if (!ms) return '—'
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function JsonBlock({ data, label }) {
  const [open, setOpen] = useState(false)
  if (!data || Object.keys(data).length === 0) return null
  return (
    <div style={{ marginTop: '8px' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none',
          color: '#6b7280', fontSize: '11px', cursor: 'pointer', padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>
        <ChevronDown size={11} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        {label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.pre
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            style={{
              margin: '8px 0 0', padding: '10px 12px', background: 'rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px',
              fontSize: '11px', color: '#86efac', overflowX: 'auto', lineHeight: 1.6,
              fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            }}>
            {JSON.stringify(data, null, 2)}
          </motion.pre>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Run Row ─────────────────────────────────────────────────────────────────
function RunRow({ run, onClick, selected }) {
  const m = RUN_STATUS[run.status] || RUN_STATUS.FAILED
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={() => onClick(run)}
      style={{
        display: 'grid', gridTemplateColumns: '1fr auto auto auto',
        alignItems: 'center', gap: '16px',
        padding: '12px 16px', cursor: 'pointer',
        background: selected ? 'rgba(34,197,94,0.05)' : 'transparent',
        borderLeft: `2px solid ${selected ? '#22c55e' : 'transparent'}`,
        transition: 'background 0.15s, border-color 0.15s',
      }}
      whileHover={{ background: selected ? 'rgba(34,197,94,0.07)' : 'rgba(255,255,255,0.02)' }}>

      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '12px', fontWeight: 400, color: '#d1d5db', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {run.externalRunId || run.id.slice(0, 8)}
        </div>
        <div style={{ fontSize: '11px', color: '#4b5563', fontWeight: 300, marginTop: '2px' }}>
          {fmtDate(run.startedAt)}
        </div>
      </div>

      <span style={{ color: m.color, fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: m.color, flexShrink: 0 }} />
        {m.label}
      </span>

      <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: 300, textAlign: 'right' }}>
        {fmtDuration(run.durationMs)}
      </span>

      {run.slaBreached && (
        <AlertCircle size={12} style={{ color: '#f59e0b' }} title="SLA breached" />
      )}
      {!run.slaBreached && <span style={{ width: 12 }} />}
    </motion.div>
  )
}

// ─── Run Detail Panel ─────────────────────────────────────────────────────────
function RunDetailPanel({ run, onClose }) {
  if (!run) return null
  const m = RUN_STATUS[run.status] || RUN_STATUS.FAILED

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
      style={{
        background: '#111', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '12px', padding: '20px', minWidth: 0,
      }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>Run detail</div>
        <button onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '2px' }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <InfoRow label="Status">
          <Badge status={run.status} map={RUN_STATUS} />
          {run.slaBreached && (
            <span style={{ fontSize: '11px', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <AlertCircle size={10} /> SLA breached
            </span>
          )}
        </InfoRow>
        <InfoRow label="Run ID"><code style={{ fontSize: '11px', color: '#86efac' }}>{run.id}</code></InfoRow>
        {run.externalRunId && <InfoRow label="External ID"><code style={{ fontSize: '11px', color: '#d1d5db' }}>{run.externalRunId}</code></InfoRow>}
        <InfoRow label="Started">{fmtDate(run.startedAt)}</InfoRow>
        <InfoRow label="Ended">{fmtDate(run.endedAt)}</InfoRow>
        <InfoRow label="Duration">{fmtDuration(run.durationMs)}</InfoRow>
        {run.slaDeadline && <InfoRow label="SLA deadline">{fmtDate(run.slaDeadline)}</InfoRow>}
      </div>

      <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
        <JsonBlock data={run.triggerPayload} label="Trigger payload" />
        <JsonBlock data={run.resultPayload}  label="Result payload" />
        <JsonBlock data={run.errorPayload}   label="Error payload" />
      </div>
    </motion.div>
  )
}

function InfoRow({ label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
      <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: 300, minWidth: '90px', paddingTop: '2px' }}>{label}</span>
      <div style={{ fontSize: '12px', color: '#d1d5db', fontWeight: 300, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>{children}</div>
    </div>
  )
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────
function EditWorkflowModal({ workflow, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: workflow.name,
    description: workflow.description || '',
    status: workflow.status,
    slaSeconds: workflow.slaSeconds || '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setLoading(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        status: form.status,
        slaSeconds: form.slaSeconds ? Number(form.slaSeconds) : undefined,
      }
      const { data } = await workflowAPI.update(workflow.id, payload)
      onSaved(data)
      toast.success('Workflow updated')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setLoading(false)
    }
  }

  const s = {
    overlay: {
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    },
    modal: {
      background: '#111', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '420px',
      fontFamily: "'DM Sans', sans-serif",
    },
    label: { display: 'block', fontSize: '11px', fontWeight: 400, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '7px' },
    input: {
      width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '10px 12px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none', boxSizing: 'border-box',
    },
    select: {
      width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '10px 12px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none', boxSizing: 'border-box', cursor: 'pointer',
    },
  }

  return (
    <motion.div style={s.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div style={s.modal} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <div style={{ fontSize: '16px', fontWeight: 400, color: '#fff', marginBottom: '4px' }}>Edit workflow</div>
        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '24px' }}>Update workflow configuration</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={s.label}>Name</label>
            <input style={s.input} value={form.name} onChange={e => set('name', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>
          <div>
            <label style={s.label}>Description</label>
            <textarea style={{ ...s.input, resize: 'vertical', minHeight: '68px' }} value={form.description}
              onChange={e => set('description', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>
          <div>
            <label style={s.label}>Status</label>
            <select style={s.select} value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="PAUSED">Paused</option>
            </select>
          </div>
          <div>
            <label style={s.label}>SLA (seconds)</label>
            <input style={s.input} type="number" min={1} max={86400} value={form.slaSeconds}
              onChange={e => set('slaSeconds', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={onClose}
            style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '10px', fontSize: '13px', color: '#9ca3af', fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={loading}
            style={{ flex: 1, background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px', padding: '10px', fontSize: '13px', fontFamily: "'DM Sans', sans-serif", fontWeight: 500, cursor: 'pointer', opacity: loading ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
            {loading ? <Spinner size={13} color="#000" /> : <Save size={13} />}
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Main Detail Page ─────────────────────────────────────────────────────────
export default function WorkflowDetail() {
  const { workflowId } = useParams()
  const navigate       = useNavigate()

  const [workflow, setWorkflow]     = useState(null)
  const [runs, setRuns]             = useState([])
  const [selectedRun, setSelectedRun] = useState(null)
  const [loading, setLoading]       = useState(true)
  const [runsLoading, setRunsLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [showEdit, setShowEdit]     = useState(false)
  const [page, setPage]             = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const fetchWorkflow = useCallback(async () => {
    try {
      const { data } = await workflowAPI.getById(workflowId)
      setWorkflow(data)
    } catch {
      toast.error('Failed to load workflow')
      navigate('/workflows')
    } finally {
      setLoading(false)
    }
  }, [workflowId, navigate])

  const fetchRuns = useCallback(async (pg = 0) => {
    setRunsLoading(true)
    try {
      const params = { page: pg, size: 20 }
      if (statusFilter) params.status = statusFilter
      const { data } = await workflowRunAPI.list(workflowId, params)
      setRuns(data.content || data)
      setTotalPages(data.totalPages || 1)
      setPage(pg)
    } catch {
      toast.error('Failed to load runs')
    } finally {
      setRunsLoading(false)
    }
  }, [workflowId, statusFilter])

  useEffect(() => { fetchWorkflow() }, [fetchWorkflow])
  useEffect(() => { fetchRuns(0) }, [fetchRuns])

  const handleRotate = async () => {
    try {
      const { data } = await workflowAPI.rotateSecret(workflowId)
      toast.success('Secret rotated — copy it now!')
      // Show secret via a simple prompt since we're in detail page
      window.prompt('New webhook secret (copy now — won\'t be shown again):', data.webhookSecret)
    } catch {
      toast.error('Failed to rotate secret')
    }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Spinner size={24} />
    </div>
  )

  if (!workflow) return null

  const wfStatus  = WF_STATUS[workflow.status] || { color: '#6b7280', label: workflow.status }
  const trigger   = TRIGGER_META[workflow.triggerType] || { label: workflow.triggerType, color: '#6b7280' }

  const s = {
    page: { minHeight: '100vh', background: '#0a0a0a', fontFamily: "'DM Sans', sans-serif", fontWeight: 300 },
    gridBg: {
      position: 'fixed', inset: 0,
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    },
    inner: { position: 'relative', zIndex: 1, maxWidth: '960px', margin: '0 auto', padding: '40px 24px' },
    back: {
      display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none',
      color: '#6b7280', cursor: 'pointer', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
      fontWeight: 300, marginBottom: '24px', padding: 0,
    },
    card: {
      background: '#111', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px', padding: '20px 24px', marginBottom: '20px',
    },
    sectionTitle: { fontSize: '12px', fontWeight: 400, color: '#6b7280', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '16px' },
    filterBtn: (active) => ({
      background: active ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.04)',
      border: `1px solid ${active ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.07)'}`,
      borderRadius: '20px', padding: '4px 12px', fontSize: '11px',
      color: active ? '#22c55e' : '#6b7280', cursor: 'pointer',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 400,
    }),
    iconBtn: {
      display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '7px 12px',
      fontSize: '12px', color: '#9ca3af', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 300,
    },
  }

  return (
    <>

<Helmet>
        <title>Workflow {workflowId} | OpsSafe</title>
        <meta 
          name="description" 
          content={`Detailed view, execution logs, and performance metrics for workflow ${workflowId} in OpsSafe.`} 
        />
      </Helmet>

      <style>{`${fonts} @keyframes spin { to { transform: rotate(360deg); } } input::placeholder,select option { background: #111; }`}</style>
      <div style={s.page}>
        <div style={s.gridBg} />
        <div style={s.inner}>
          {/* Back */}
          <button style={s.back} onClick={() => navigate('/workflows')}>
            <ArrowLeft size={14} /> Workflows
          </button>

          {/* Workflow header card */}
          <div style={s.card}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '20px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px', margin: 0 }}>
                    {workflow.name}
                  </h1>
                  <span style={{ fontSize: '11px', color: wfStatus.color, background: `${wfStatus.color}18`, border: `1px solid ${wfStatus.color}30`, borderRadius: '20px', padding: '2px 10px' }}>
                    {wfStatus.label}
                  </span>
                </div>
                {workflow.description && (
                  <p style={{ fontSize: '13px', color: '#6b7280', fontWeight: 300, margin: 0, lineHeight: 1.5 }}>
                    {workflow.description}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', flexShrink: 0, flexWrap: 'wrap' }}>
                <button style={s.iconBtn} onClick={() => setShowEdit(true)}>
                  <Edit2 size={12} /> Edit
                </button>
                <button style={s.iconBtn} onClick={handleRotate}>
                  <RotateCcw size={12} /> Rotate secret
                </button>
              </div>
            </div>

            {/* Meta pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: trigger.color, background: `${trigger.color}14`, border: `1px solid ${trigger.color}30`, borderRadius: '20px', padding: '3px 10px' }}>
                <Zap size={9} /> {trigger.label}
              </span>
              {workflow.slaSeconds && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#6b7280' }}>
                  <Clock size={10} /> SLA {workflow.slaSeconds}s
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#4b5563' }}>
                <Shield size={10} /> ID: <code style={{ fontSize: '10px', color: '#6b7280' }}>{workflow.id}</code>
              </span>
            </div>
          </div>

          {/* Runs section */}
          <div style={{ display: 'grid', gridTemplateColumns: selectedRun ? '1fr 340px' : '1fr', gap: '16px', alignItems: 'start' }}>
            {/* Runs list */}
            <div style={s.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={s.sectionTitle}>Runs</div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {/* Status filters */}
                  {['', 'RUNNING', 'SUCCESS', 'FAILED', 'TIMED_OUT'].map(st => (
                    <button key={st} style={s.filterBtn(statusFilter === st)} onClick={() => setStatusFilter(st)}>
                      {st || 'All'}
                    </button>
                  ))}

                  <button style={{ ...s.iconBtn, padding: '5px 8px' }} onClick={() => fetchRuns(page)}>
                    <RefreshCw size={12} style={runsLoading ? { animation: 'spin 0.7s linear infinite' } : {}} />
                  </button>
                </div>
              </div>

              {runsLoading && runs.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
                  <Spinner />
                </div>
              ) : runs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 24px', color: '#4b5563', fontSize: '13px' }}>
                  <Activity size={24} style={{ margin: '0 auto 10px', color: '#374151' }} />
                  No runs found
                </div>
              ) : (
                <>
                  {/* Table header */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: '16px', padding: '6px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '4px' }}>
                    {['Run / Started', 'Status', 'Duration', ''].map(h => (
                      <div key={h} style={{ fontSize: '10px', color: '#4b5563', fontWeight: 400, letterSpacing: '0.07em', textTransform: 'uppercase' }}>{h}</div>
                    ))}
                  </div>

                  <AnimatePresence>
                    {runs.map(run => (
                      <RunRow
                        key={run.id}
                        run={run}
                        onClick={r => setSelectedRun(prev => prev?.id === r.id ? null : r)}
                        selected={selectedRun?.id === run.id}
                      />
                    ))}
                  </AnimatePresence>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <button key={i} onClick={() => fetchRuns(i)}
                          style={{
                            width: '28px', height: '28px', borderRadius: '6px', border: '1px solid',
                            borderColor: page === i ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.07)',
                            background: page === i ? 'rgba(34,197,94,0.12)' : 'transparent',
                            color: page === i ? '#22c55e' : '#6b7280',
                            fontSize: '12px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                          }}>
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Run detail */}
            <AnimatePresence>
              {selectedRun && (
                <RunDetailPanel run={selectedRun} onClose={() => setSelectedRun(null)} />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

        <WorkflowViolationsMini workflowId={workflowId} limit={5} />


      {/* Edit modal */}
      <AnimatePresence>
        {showEdit && (
          <EditWorkflowModal
            workflow={workflow}
            onClose={() => setShowEdit(false)}
            onSaved={updated => { setWorkflow(updated); setShowEdit(false) }}
          />
        )}
      </AnimatePresence>
    </>
  )
}