import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Zap, Clock, Trash2, RotateCcw, ChevronRight,
  Activity, AlertCircle, CheckCircle2, XCircle, Search, X
} from 'lucide-react'
import toast from 'react-hot-toast'
import { workflowAPI } from '../services/api'
import { Helmet } from 'react-helmet'


// ─── Shared design tokens ─────────────────────────────────────────────────────
const fonts = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@200;300;400;500&display=swap');`

const STATUS_META = {
  ACTIVE:   { color: '#22c55e', bg: 'rgba(34,197,94,0.10)',  border: 'rgba(34,197,94,0.20)',  label: 'Active',   Icon: CheckCircle2 },
  INACTIVE: { color: '#6b7280', bg: 'rgba(107,114,128,0.10)', border: 'rgba(107,114,128,0.20)', label: 'Inactive', Icon: XCircle },
  PAUSED:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.20)', label: 'Paused',   Icon: AlertCircle },
}

const TRIGGER_META = {
  WEBHOOK:   { label: 'Webhook',   color: '#818cf8' },
  SCHEDULE:  { label: 'Schedule',  color: '#38bdf8' },
  MANUAL:    { label: 'Manual',    color: '#a78bfa' },
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
function Spinner({ size = 14, color = '#000' }) {
  return (
    <span style={{
      width: size, height: size,
      border: `1.5px solid rgba(0,0,0,0.2)`,
      borderTopColor: color,
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      display: 'inline-block',
      flexShrink: 0,
    }} />
  )
}

// ─── Create Workflow Modal ─────────────────────────────────────────────────────
function CreateWorkflowModal({ onClose, onCreated }) {
  const [form, setForm]       = useState({ name: '', description: '', triggerType: 'WEBHOOK', slaSeconds: '' })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setLoading(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        triggerType: form.triggerType,
        slaSeconds: form.slaSeconds ? Number(form.slaSeconds) : undefined,
      }
      const { data } = await workflowAPI.create(payload)
      onCreated(data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create workflow')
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
      borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '440px',
      fontFamily: "'DM Sans', sans-serif",
    },
    title: { fontSize: '16px', fontWeight: 400, color: '#fff', marginBottom: '4px' },
    sub:   { fontSize: '12px', fontWeight: 300, color: '#6b7280', marginBottom: '24px' },
    label: { display: 'block', fontSize: '11px', fontWeight: 400, color: '#6b7280', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '7px' },
    input: {
      width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '10px 12px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none', boxSizing: 'border-box',
    },
    select: {
      width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '10px 12px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none', boxSizing: 'border-box',
      cursor: 'pointer',
    },
    row: { display: 'flex', gap: '12px', marginTop: '20px' },
    btnPrimary: {
      flex: 1, background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px',
      padding: '10px 16px', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    },
    btnSecondary: {
      flex: 1, background: 'rgba(255,255,255,0.04)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '10px 16px', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
      fontWeight: 300, cursor: 'pointer',
    },
  }

  return (


    
    <motion.div style={s.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div style={s.modal} initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }}>
        <div style={s.title}>Create workflow</div>
        <div style={s.sub}>Configure your new automation workflow</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={s.label}>Name *</label>
            <input style={s.input} placeholder="e.g. Order processing" value={form.name}
              onChange={e => set('name', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>

          <div>
            <label style={s.label}>Description</label>
            <textarea style={{ ...s.input, resize: 'vertical', minHeight: '72px' }}
              placeholder="What does this workflow do?" value={form.description}
              onChange={e => set('description', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>

          <div>
            <label style={s.label}>Trigger type</label>
            <select style={s.select} value={form.triggerType} onChange={e => set('triggerType', e.target.value)}>
              <option value="WEBHOOK">Webhook</option>
              <option value="SCHEDULE">Schedule</option>
              <option value="MANUAL">Manual</option>
            </select>
          </div>

          <div>
            <label style={s.label}>SLA (seconds)</label>
            <input style={s.input} type="number" placeholder="e.g. 300 for 5 min" min={1} max={86400}
              value={form.slaSeconds} onChange={e => set('slaSeconds', e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
          </div>
        </div>

        <div style={s.row}>
          <button style={s.btnSecondary} onClick={onClose}>Cancel</button>
          <button style={{ ...s.btnPrimary, opacity: loading ? 0.6 : 1 }} onClick={handleSubmit} disabled={loading}>
            {loading ? <Spinner color="#000" /> : <Plus size={14} />}
            {loading ? 'Creating...' : 'Create workflow'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Secret Reveal Modal ──────────────────────────────────────────────────────
function SecretModal({ secret, workflowName, onClose }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(secret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const s = {
    overlay: {
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
    },
    modal: {
      background: '#111', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '440px',
      fontFamily: "'DM Sans', sans-serif",
    },
    warn: {
      background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.20)',
      borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#fbbf24',
      fontWeight: 300, marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '8px',
    },
    secretBox: {
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px', padding: '12px 14px', fontFamily: 'monospace',
      fontSize: '12px', color: '#86efac', wordBreak: 'break-all', letterSpacing: '0.05em',
      marginBottom: '16px', lineHeight: 1.6,
    },
  }
  return (
    <motion.div style={s.overlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div style={s.modal} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <div style={{ fontSize: '16px', fontWeight: 400, color: '#fff', marginBottom: '4px' }}>Webhook secret</div>
        <div style={{ fontSize: '12px', fontWeight: 300, color: '#6b7280', marginBottom: '20px' }}>
          For <span style={{ color: '#d1d5db' }}>{workflowName}</span>
        </div>
        <div style={s.warn}>
          <AlertCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
          Save this secret now — it won't be shown again after you close this dialog.
        </div>
        <div style={s.secretBox}>{secret}</div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={copy}
            style={{
              flex: 1, background: copied ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: '8px', padding: '10px', fontSize: '13px', color: copied ? '#22c55e' : '#d1d5db',
              fontFamily: "'DM Sans', sans-serif", fontWeight: 400, cursor: 'pointer',
              transition: 'all 0.2s',
            }}>
            {copied ? '✓ Copied!' : 'Copy secret'}
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px',
              padding: '10px', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
              fontWeight: 500, cursor: 'pointer',
            }}>
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Workflow Card ────────────────────────────────────────────────────────────
function WorkflowCard({ wf, onDelete, onRotate, onClick }) {
  const [rotating, setRotating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const status  = STATUS_META[wf.status]  || STATUS_META.INACTIVE
  const trigger = TRIGGER_META[wf.triggerType] || { label: wf.triggerType, color: '#6b7280' }
  const StatusIcon = status.Icon

  const handleRotate = async (e) => {
    e.stopPropagation()
    setRotating(true)
    try { await onRotate(wf.id) }
    finally { setRotating(false) }
  }

  const handleDelete = async (e) => {
    e.stopPropagation()
    if (!window.confirm(`Delete "${wf.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try { await onDelete(wf.id) }
    finally { setDeleting(false) }
  }

  return (

    

    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      onClick={() => onClick(wf.id)}
      style={{
        background: '#111', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '12px', padding: '18px 20px', cursor: 'pointer',
        transition: 'border-color 0.2s, background 0.2s',
        position: 'relative', overflow: 'hidden',
      }}
      whileHover={{ borderColor: 'rgba(255,255,255,0.14)', background: '#141414' }}>

      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '14px', fontWeight: 400, color: '#fff', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {wf.name}
          </div>
          {wf.description && (
            <div style={{ fontSize: '12px', fontWeight: 300, color: '#6b7280', lineHeight: 1.5,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {wf.description}
            </div>
          )}
        </div>

        {/* Status badge */}
        <span style={{
          flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '5px',
          background: status.bg, border: `1px solid ${status.border}`,
          borderRadius: '20px', padding: '3px 10px',
          fontSize: '11px', fontWeight: 400, color: status.color, whiteSpace: 'nowrap',
        }}>
          <StatusIcon size={10} />
          {status.label}
        </span>
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '5px',
          fontSize: '11px', fontWeight: 400, color: trigger.color,
          background: `${trigger.color}14`, border: `1px solid ${trigger.color}30`,
          borderRadius: '20px', padding: '2px 9px',
        }}>
          <Zap size={9} />
          {trigger.label}
        </span>

        {wf.slaSeconds && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#6b7280', fontWeight: 300 }}>
            <Clock size={10} />
            SLA {wf.slaSeconds}s
          </span>
        )}
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '11px', color: '#4b5563', fontWeight: 300 }}>
          {new Date(wf.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            onClick={handleRotate}
            disabled={rotating}
            title="Rotate webhook secret"
            style={{
              background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer',
              padding: '4px', borderRadius: '6px', display: 'flex', alignItems: 'center',
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#22c55e')}
            onMouseLeave={e => (e.currentTarget.style.color = '#4b5563')}>
            <RotateCcw size={13} style={rotating ? { animation: 'spin 0.7s linear infinite' } : {}} />
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            title="Delete workflow"
            style={{
              background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer',
              padding: '4px', borderRadius: '6px', display: 'flex', alignItems: 'center',
              transition: 'color 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
            onMouseLeave={e => (e.currentTarget.style.color = '#4b5563')}>
            {deleting ? <Spinner size={13} color="#ef4444" /> : <Trash2 size={13} />}
          </button>

          <ChevronRight size={13} style={{ color: '#4b5563' }} />
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function WorkflowsPage() {
  const navigate = useNavigate()
  const [workflows, setWorkflows]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [secretInfo, setSecretInfo] = useState(null)   // { secret, workflowName }
  const [search, setSearch]         = useState('')

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await workflowAPI.list({ size: 100 })
      setWorkflows(data.content || data)
    } catch {
      toast.error('Failed to load workflows')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const handleCreated = (data) => {
    setShowCreate(false)
    // data has { workflow, webhookSecret }
    setWorkflows(prev => [data.workflow || data, ...prev])
    if (data.webhookSecret) {
      setSecretInfo({ secret: data.webhookSecret, workflowName: (data.workflow || data).name })
    }
    toast.success('Workflow created!')
  }

  const handleDelete = async (id) => {
    await workflowAPI.delete(id)
    setWorkflows(prev => prev.filter(w => w.id !== id))
    toast.success('Workflow deleted')
  }

  const handleRotate = async (id) => {
    try {
      const { data } = await workflowAPI.rotateSecret(id)
      const wf = workflows.find(w => w.id === id)
      setSecretInfo({ secret: data.webhookSecret, workflowName: wf?.name || '' })
      toast.success('Secret rotated!')
    } catch {
      toast.error('Failed to rotate secret')
    }
  }

  const filtered = workflows.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    (w.description || '').toLowerCase().includes(search.toLowerCase())
  )

  const s = {
    page: {
      minHeight: '100vh', background: '#0a0a0a',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300,
      padding: '0',
    },
    gridBg: {
      position: 'fixed', inset: 0,
      backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0,
    },
    inner: { position: 'relative', zIndex: 1, maxWidth: '900px', margin: '0 auto', padding: '48px 24px' },
    header: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '32px', gap: '16px', flexWrap: 'wrap' },
    h1: { fontSize: '24px', fontWeight: 300, color: '#fff', letterSpacing: '-0.3px' },
    sub: { fontSize: '13px', fontWeight: 300, color: '#6b7280', marginTop: '4px' },
    btnCreate: {
      display: 'inline-flex', alignItems: 'center', gap: '7px',
      background: '#22c55e', color: '#000', border: 'none', borderRadius: '8px',
      padding: '9px 16px', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
    },
    searchWrap: { position: 'relative', marginBottom: '24px' },
    searchIcon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', pointerEvents: 'none' },
    searchInput: {
      width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '8px', padding: '10px 12px 10px 36px', color: '#fff', fontSize: '13px',
      fontFamily: "'DM Sans', sans-serif", fontWeight: 300, outline: 'none', boxSizing: 'border-box',
    },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' },
    empty: {
      textAlign: 'center', padding: '64px 24px',
      color: '#4b5563', fontSize: '13px', fontWeight: 300,
    },
  }

  return (
    <>
  <Helmet>
        <title>Workflows | OpsSafe</title>
        <meta 
          name="description" 
          content="Manage and automate your workflows with OpsSafe. Create, edit, and monitor processes easily." 
        />
      </Helmet>
    
      <style>{`${fonts} @keyframes spin { to { transform: rotate(360deg); } } input::placeholder,textarea::placeholder{color:#6b7280;}`}</style>
      <div style={s.page}>
        <div style={s.gridBg} />
        <div style={s.inner}>
          {/* Header */}
          <div style={s.header}>
            <div>
              <div style={s.h1}>Workflows</div>
              <div style={s.sub}>{workflows.length} workflow{workflows.length !== 1 ? 's' : ''} configured</div>
            </div>
            <button style={s.btnCreate} onClick={() => setShowCreate(true)}>
              <Plus size={14} /> New workflow
            </button>
          </div>

          {/* Search */}
          <div style={s.searchWrap}>
            <Search size={14} style={s.searchIcon} />
            <input
              style={s.searchInput}
              placeholder="Search workflows..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={e => (e.target.style.borderColor = 'rgba(34,197,94,0.35)')}
              onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.07)')}
            />
            {search && (
              <button onClick={() => setSearch('')}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '2px' }}>
                <X size={14} />
              </button>
            )}
          </div>

          {/* Grid */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
              <Spinner size={20} color="#22c55e" />
            </div>
          ) : filtered.length === 0 ? (
            <div style={s.empty}>
              <Activity size={32} style={{ margin: '0 auto 12px', color: '#374151' }} />
              {search ? `No workflows match "${search}"` : 'No workflows yet — create your first one'}
            </div>
          ) : (
            <motion.div style={s.grid} layout>
              <AnimatePresence>
                {filtered.map(wf => (
                  <WorkflowCard
                    key={wf.id}
                    wf={wf}
                    onDelete={handleDelete}
                    onRotate={handleRotate}
                    onClick={(id) => navigate(`/workflows/${id}`)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && <CreateWorkflowModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />}
        {secretInfo && <SecretModal secret={secretInfo.secret} workflowName={secretInfo.workflowName} onClose={() => setSecretInfo(null)} />}
      </AnimatePresence>
    </>
  )
}