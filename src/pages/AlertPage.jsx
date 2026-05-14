import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell, BellOff, Plus, Trash2, CheckCircle2, XCircle, Clock,
  Mail, Hash, ChevronLeft, ChevronRight, AlertTriangle, Zap,
  ToggleLeft, ToggleRight, X, Loader2
} from 'lucide-react'
import { alertRuleAPI, notificationChannelAPI, alertEventAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Helmet } from 'react-helmet'


// ─── Shared style tokens ──────────────────────────────────────────────────────
const T = {
  bg:        '#0a0a0a',
  surface:   'rgba(255,255,255,0.02)',
  border:    'rgba(255,255,255,0.06)',
  borderHov: 'rgba(255,255,255,0.12)',
  green:     '#22c55e',
  greenBg:   'rgba(34,197,94,0.08)',
  greenBdr:  'rgba(34,197,94,0.18)',
  amber:     '#f59e0b',
  red:       '#ef4444',
  muted:     '#6b7280',
  sub:       '#9ca3af',
  text:      '#e5e7eb',
  white:     '#fff',
  font:      "'DM Sans', sans-serif",
}

const card = {
  background: T.surface,
  border: `1px solid ${T.border}`,
  borderRadius: '12px',
}

const STATUS_META = {
  SENT:    { color: T.green,  bg: 'rgba(34,197,94,0.08)',  bdr: 'rgba(34,197,94,0.2)',  icon: CheckCircle2 },
  FAILED:  { color: T.red,    bg: 'rgba(239,68,68,0.08)',  bdr: 'rgba(239,68,68,0.2)',  icon: XCircle },
  PENDING: { color: T.amber,  bg: 'rgba(245,158,11,0.08)', bdr: 'rgba(245,158,11,0.2)', icon: Clock },
}

const TYPE_META = {
  RUN_FAILED:   { label: 'Run Failed',   color: T.red,   icon: XCircle },
  SLA_BREACHED: { label: 'SLA Breached', color: T.amber, icon: AlertTriangle },
  RUN_TIMEOUT:  { label: 'Timeout',      color: '#a78bfa', icon: Clock },
}

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
const Badge = ({ color, bg, bdr, children }) => (
  <span style={{
    fontSize: '10px', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.06em',
    padding: '3px 9px', borderRadius: '99px',
    color, background: bg, border: `1px solid ${bdr}`,
  }}>{children}</span>
)

const IconBtn = ({ onClick, title, children, danger }) => (
  <button onClick={onClick} title={title} style={{
    background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
    color: danger ? T.red : T.muted, display: 'flex', alignItems: 'center',
    borderRadius: '6px', transition: 'color 0.15s',
    fontFamily: T.font,
  }}>{children}</button>
)

const Input = ({ label, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
    {label && <label style={{ fontSize: '11px', color: T.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>}
    <input {...props} style={{
      background: 'rgba(255,255,255,0.03)', border: `1px solid ${T.border}`,
      borderRadius: '8px', padding: '8px 12px', color: T.white, fontSize: '13px',
      fontFamily: T.font, outline: 'none', width: '100%',
      ...(props.style || {}),
    }} />
  </div>
)

const Select = ({ label, children, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
    {label && <label style={{ fontSize: '11px', color: T.muted, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>}
    <select {...props} style={{
      background: '#111', border: `1px solid ${T.border}`,
      borderRadius: '8px', padding: '8px 12px', color: T.text, fontSize: '13px',
      fontFamily: T.font, outline: 'none', width: '100%',
      ...(props.style || {}),
    }}>{children}</select>
  </div>
)

// ─── Modal wrapper ────────────────────────────────────────────────────────────
function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)', zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.18 }}
          onClick={e => e.stopPropagation()}
          style={{
            ...card,
            width: '420px', padding: '24px',
            background: '#111', border: `1px solid rgba(255,255,255,0.1)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <span style={{ fontSize: '14px', fontWeight: 500, color: T.white }}>{title}</span>
            <IconBtn onClick={onClose}><X size={14} /></IconBtn>
          </div>
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── Create Alert Rule Modal ──────────────────────────────────────────────────
function CreateRuleModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ workflowId: '', type: 'RUN_FAILED', throttleMinutes: 5 })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.workflowId.trim()) { toast.error('Workflow ID is required'); return }
    setSaving(true)
    try {
      await alertRuleAPI.create({ ...form, throttleMinutes: Number(form.throttleMinutes) })
      toast.success('Alert rule created')
      onCreated()
      onClose()
      setForm({ workflowId: '', type: 'RUN_FAILED', throttleMinutes: 5 })
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to create rule')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="New Alert Rule">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input label="Workflow ID (UUID)" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          value={form.workflowId} onChange={e => setForm(p => ({ ...p, workflowId: e.target.value }))} />
        <Select label="Alert Type" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
          <option value="RUN_FAILED">Run Failed</option>
          <option value="SLA_BREACHED">SLA Breached</option>
          <option value="RUN_TIMEOUT">Run Timeout</option>
        </Select>
        <Input label="Throttle (minutes)" type="number" min="0"
          value={form.throttleMinutes} onChange={e => setForm(p => ({ ...p, throttleMinutes: e.target.value }))} />
        <button onClick={submit} disabled={saving} style={{
          marginTop: '4px', padding: '9px', borderRadius: '8px', border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
          background: T.green, color: '#000', fontSize: '13px', fontWeight: 500, fontFamily: T.font,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
        }}>
          {saving ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={13} />}
          {saving ? 'Creating…' : 'Create Rule'}
        </button>
      </div>
    </Modal>
  )
}

// ─── Create Channel Modal ─────────────────────────────────────────────────────
function CreateChannelModal({ open, onClose, onCreated }) {
  const [type, setType] = useState('EMAIL')
  const [email, setEmail] = useState('')
  const [webhook, setWebhook] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    const config = type === 'EMAIL'
      ? { email }
      : { webhookUrl: webhook }
    if (type === 'EMAIL' && !email) { toast.error('Email is required'); return }
    if (type === 'SLACK' && !webhook) { toast.error('Webhook URL is required'); return }
    setSaving(true)
    try {
      await notificationChannelAPI.create({ type, config })
      toast.success('Channel added')
      onCreated()
      onClose()
      setEmail(''); setWebhook('')
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to add channel')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Notification Channel">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Select label="Channel Type" value={type} onChange={e => setType(e.target.value)}>
          <option value="EMAIL">Email</option>
          <option value="SLACK">Slack Webhook</option>
        </Select>
        {type === 'EMAIL'
          ? <Input label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          : <Input label="Slack Webhook URL" placeholder="https://hooks.slack.com/…" value={webhook} onChange={e => setWebhook(e.target.value)} />
        }
        <button onClick={submit} disabled={saving} style={{
          marginTop: '4px', padding: '9px', borderRadius: '8px', border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
          background: T.green, color: '#000', fontSize: '13px', fontWeight: 500, fontFamily: T.font,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
        }}>
          {saving ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Plus size={13} />}
          {saving ? 'Saving…' : 'Add Channel'}
        </button>
      </div>
    </Modal>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, count, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon size={13} color={T.green} />
        <span style={{ fontSize: '13px', fontWeight: 400, color: T.white }}>{title}</span>
        {count != null && (
          <span style={{ fontSize: '10px', color: T.muted, background: 'rgba(255,255,255,0.05)', border: `1px solid ${T.border}`, borderRadius: '99px', padding: '1px 7px' }}>{count}</span>
        )}
      </div>
      {action}
    </div>
  )
}

// ─── Alert Rules Panel ────────────────────────────────────────────────────────
function AlertRulesPanel() {
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await alertRuleAPI.list()
      setRules(data?.data ?? data ?? [])
    } catch { toast.error('Failed to load alert rules') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const deleteRule = async (id) => {
    try {
      await alertRuleAPI.delete(id)
      toast.success('Rule deleted')
      setRules(p => p.filter(r => r.id !== id))
    } catch { toast.error('Failed to delete rule') }
  }

  return (
    <>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        style={{ ...card, padding: '18px' }}>
        <SectionHeader
          icon={Zap} title="Alert Rules" count={rules.length}
          action={
            <button onClick={() => setShowModal(true)} style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              fontSize: '11px', color: T.green, background: T.greenBg,
              border: `1px solid ${T.greenBdr}`, borderRadius: '7px', padding: '5px 10px',
              cursor: 'pointer', fontFamily: T.font,
            }}><Plus size={11} /> New Rule</button>
          }
        />

        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center' }}>
            <Loader2 size={16} color={T.muted} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : rules.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: T.muted, fontSize: '12px' }}>
            No alert rules yet. Create one to get notified.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {rules.map((rule, i) => {
              const meta = TYPE_META[rule.type] || {}
              const Icon = meta.icon || Bell
              return (
                <motion.div key={rule.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: i < rules.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${meta.color}15`, border: `1px solid ${meta.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={12} color={meta.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 400, color: T.text }}>{meta.label}</div>
                      <div style={{ fontSize: '10px', color: T.muted, marginTop: '1px', fontFamily: 'monospace' }}>
                        {rule.workflowId?.slice(0, 8)}… · throttle {rule.throttleMinutes}m
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Badge color={rule.enabled ? T.green : T.muted} bg={rule.enabled ? T.greenBg : 'rgba(255,255,255,0.04)'} bdr={rule.enabled ? T.greenBdr : T.border}>
                      {rule.enabled ? 'Active' : 'Off'}
                    </Badge>
                    <IconBtn onClick={() => deleteRule(rule.id)} danger title="Delete"><Trash2 size={12} /></IconBtn>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>

      <CreateRuleModal open={showModal} onClose={() => setShowModal(false)} onCreated={load} />
    </>
  )
}

// ─── Channels Panel ───────────────────────────────────────────────────────────
function ChannelsPanel() {
  const [channels, setChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await notificationChannelAPI.list()
      setChannels(data?.data ?? data ?? [])
    } catch { toast.error('Failed to load channels') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const deleteChannel = async (id) => {
    try {
      await notificationChannelAPI.delete(id)
      toast.success('Channel removed')
      setChannels(p => p.filter(c => c.id !== id))
    } catch { toast.error('Failed to remove channel') }
  }

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.08 }}
        style={{ ...card, padding: '18px' }}>
        <SectionHeader
          icon={Bell} title="Notification Channels" count={channels.length}
          action={
            <button onClick={() => setShowModal(true)} style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              fontSize: '11px', color: T.green, background: T.greenBg,
              border: `1px solid ${T.greenBdr}`, borderRadius: '7px', padding: '5px 10px',
              cursor: 'pointer', fontFamily: T.font,
            }}><Plus size={11} /> Add Channel</button>
          }
        />

        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center' }}>
            <Loader2 size={16} color={T.muted} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : channels.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: T.muted, fontSize: '12px' }}>
            No channels configured. Add Email or Slack to receive alerts.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {channels.map((ch, i) => {
              const isEmail = ch.type === 'EMAIL'
              const Icon = isEmail ? Mail : Hash
              const detail = isEmail ? ch.config?.email : ch.config?.webhookUrl
              return (
                <motion.div key={ch.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: i < channels.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: T.greenBg, border: `1px solid ${T.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={12} color={T.green} />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 400, color: T.text }}>{ch.type}</div>
                      <div style={{ fontSize: '10px', color: T.muted, marginTop: '1px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {detail || '—'}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Badge color={ch.enabled ? T.green : T.muted} bg={ch.enabled ? T.greenBg : 'rgba(255,255,255,0.04)'} bdr={ch.enabled ? T.greenBdr : T.border}>
                      {ch.enabled ? 'Active' : 'Off'}
                    </Badge>
                    <IconBtn onClick={() => deleteChannel(ch.id)} danger title="Remove"><Trash2 size={12} /></IconBtn>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>

      <CreateChannelModal open={showModal} onClose={() => setShowModal(false)} onCreated={load} />
    </>
  )
}

// ─── Alert Events Panel ───────────────────────────────────────────────────────
function AlertEventsPanel() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 8 }
      if (statusFilter) params.status = statusFilter
      const { data } = await alertEventAPI.list(params)
      const payload = data?.data ?? data
      setEvents(payload?.content ?? payload ?? [])
      setTotalPages(payload?.totalPages ?? 1)
    } catch { toast.error('Failed to load alerts') }
    finally { setLoading(false) }
  }, [page, statusFilter])

  useEffect(() => { load() }, [load])

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.14 }}
      style={{ ...card, padding: '18px' }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={13} color={T.green} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: T.white }}>Alert History</span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['', 'SENT', 'FAILED', 'PENDING'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(0) }} style={{
              fontSize: '10px', padding: '3px 9px', borderRadius: '99px', cursor: 'pointer', fontFamily: T.font,
              border: `1px solid ${statusFilter === s ? T.greenBdr : T.border}`,
              background: statusFilter === s ? T.greenBg : 'transparent',
              color: statusFilter === s ? T.green : T.muted,
            }}>{s || 'All'}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '32px', textAlign: 'center' }}>
          <Loader2 size={16} color={T.muted} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      ) : events.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', color: T.muted, fontSize: '12px' }}>
          <BellOff size={20} color={T.border} style={{ marginBottom: '8px' }} />
          <div>No alerts found.</div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {events.map((ev, i) => {
              const sm = STATUS_META[ev.status] || STATUS_META.PENDING
              const tm = TYPE_META[ev.type] || {}
              const SI = sm.icon
              return (
                <motion.div key={ev.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                    padding: '10px 0', gap: '12px',
                    borderBottom: i < events.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: 1, minWidth: 0 }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', flexShrink: 0, background: `${sm.color}12`, border: `1px solid ${sm.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px' }}>
                      <SI size={12} color={sm.color} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 400, color: tm.color || T.text }}>{tm.label || ev.type}</span>
                        <Badge color={sm.color} bg={sm.bg} bdr={sm.bdr}>{ev.status}</Badge>
                      </div>
                      <div style={{ fontSize: '11px', color: T.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ev.message}
                      </div>
                      <div style={{ fontSize: '10px', color: '#374151', marginTop: '3px', fontFamily: 'monospace' }}>
                        {ev.workflowId?.slice(0, 8)}… · {new Date(ev.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {ev.attemptCount > 0 && (
                    <span style={{ fontSize: '10px', color: T.muted, flexShrink: 0 }}>{ev.attemptCount} attempt{ev.attemptCount > 1 ? 's' : ''}</span>
                  )}
                </motion.div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', marginTop: '12px', paddingTop: '10px', borderTop: `1px solid ${T.border}` }}>
              <span style={{ fontSize: '11px', color: T.muted }}>Page {page + 1} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page === 0 ? 'not-allowed' : 'pointer', color: T.muted, display: 'flex' }}>
                <ChevronLeft size={12} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', color: T.muted, display: 'flex' }}>
                <ChevronRight size={12} />
              </button>
            </div>
          )}
        </>
      )}
    </motion.div>
  )
}

// ─── Main AlertsPage ──────────────────────────────────────────────────────────
export default function AlertsPage() {
  return (
    <>

     <Helmet>
        <title>Alerts & Notifications | OpsSafe</title>
        <meta 
          name="description" 
          content="Manage alert rules, configure notification channels, and track alert history in real-time with OpsSafe." 
        />
      </Helmet>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div style={{ fontSize: '16px', fontWeight: 300, color: T.white, letterSpacing: '-0.2px' }}>
            Alerts & Notifications
          </div>
          <div style={{ fontSize: '12px', color: T.muted, marginTop: '3px' }}>
            Manage alert rules, notification channels, and review alert history.
          </div>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <AlertRulesPanel />
          <ChannelsPanel />
        </div>

        <AlertEventsPanel />
      </div>
    </>
  )
}