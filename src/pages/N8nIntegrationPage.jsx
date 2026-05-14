import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Key, Plus, Trash2, Copy, CheckCircle2, Eye, EyeOff,
  Zap, RefreshCw, AlertCircle, Globe, Shield,
  ChevronRight, X, Terminal, Clock, Activity,
  ExternalLink, PlugZap
} from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import { Helmet } from 'react-helmet'


// ─── Design tokens — EXACT match to your existing UI ─────────────────────────
const G = {
  green:     '#22c55e',
  greenDim:  'rgba(34,197,94,0.10)',
  greenBdr:  'rgba(34,197,94,0.20)',
  amber:     '#f59e0b',
  amberDim:  'rgba(245,158,11,0.10)',
  amberBdr:  'rgba(245,158,11,0.20)',
  red:       '#ef4444',
  redDim:    'rgba(239,68,68,0.10)',
  redBdr:    'rgba(239,68,68,0.20)',
  blue:      '#3b82f6',
  blueDim:   'rgba(59,130,246,0.10)',
  blueBdr:   'rgba(59,130,246,0.20)',
  bg:        '#080808',
  card:      'rgba(255,255,255,0.025)',
  cardBdr:   'rgba(255,255,255,0.07)',
  divider:   'rgba(255,255,255,0.05)',
  textPri:   '#f1f5f9',
  textSec:   '#6b7280',
  textHint:  '#374151',
  font:      "'DM Sans', sans-serif",
}

// ─── API helpers ──────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

function getToken() {
  return localStorage.getItem('accessToken') || null
}

async function apiFetch(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || json.error || 'Request failed')
  return json.data ?? json
}

// ─── n8n integration API ──────────────────────────────────────────────────────
export const n8nAPI = {
  createKey:  (payload) => apiFetch('/integrations/n8n/keys', { method: 'POST', body: JSON.stringify(payload) }),
  listKeys:   ()        => apiFetch('/integrations/n8n/keys'),
  revokeKey:  (keyId)   => apiFetch(`/integrations/n8n/keys/${keyId}`, { method: 'DELETE' }),
  testConn:   (apiKey)  => fetch(`${API_BASE}/integrations/n8n/test`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': apiKey },
  }).then(r => r.json()),
}

// ─── Atoms ────────────────────────────────────────────────────────────────────
function Pill({ children, color = 'green' }) {
  const map = {
    green: { bg: G.greenDim, bdr: G.greenBdr, txt: G.green },
    amber: { bg: G.amberDim, bdr: G.amberBdr, txt: G.amber },
    red:   { bg: G.redDim,   bdr: G.redBdr,   txt: G.red   },
    blue:  { bg: G.blueDim,  bdr: G.blueBdr,  txt: G.blue  },
    gray:  { bg: 'rgba(255,255,255,0.04)', bdr: G.cardBdr, txt: G.textSec },
  }
  const t = map[color] || map.gray
  return (
    <span style={{ fontSize: '10px', padding: '2px 9px', borderRadius: '99px', background: t.bg, border: `1px solid ${t.bdr}`, color: t.txt, fontWeight: 400 }}>
      {children}
    </span>
  )
}

function Btn({ children, onClick, variant = 'default', size = 'md', disabled, icon: Icon }) {
  const sm = size === 'sm'
  const styles = {
    default: { bg: G.card, bdr: G.cardBdr, txt: G.textPri },
    primary: { bg: G.greenDim, bdr: G.greenBdr, txt: G.green },
    danger:  { bg: G.redDim,   bdr: G.redBdr,   txt: G.red   },
  }
  const s = styles[variant] || styles.default
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        padding: sm ? '4px 10px' : '6px 13px',
        fontSize: sm ? '11px' : '12px', fontWeight: 400,
        background: s.bg, border: `1px solid ${s.bdr}`, color: s.txt,
        borderRadius: '8px', cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1, fontFamily: G.font, transition: 'opacity 0.15s',
      }}
    >
      {Icon && <Icon size={sm ? 11 : 12} />}
      {children}
    </button>
  )
}

function DarkInput({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '11px', color: G.textSec, marginBottom: '5px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%', boxSizing: 'border-box',
          background: 'rgba(255,255,255,0.035)', border: `1px solid ${G.cardBdr}`,
          borderRadius: '8px', padding: '8px 12px',
          color: G.textPri, fontSize: '13px', fontFamily: G.font, outline: 'none',
        }}
      />
    </div>
  )
}

function DarkSelect({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '11px', color: G.textSec, marginBottom: '5px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</label>}
      <select
        value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', background: 'rgba(255,255,255,0.035)', border: `1px solid ${G.cardBdr}`,
          borderRadius: '8px', padding: '8px 12px',
          color: G.textPri, fontSize: '13px', fontFamily: G.font, outline: 'none',
        }}
      >
        <option value="">All workflows</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

// ─── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ open, title, onClose, children, width = '440px' }) {
  if (!open) return null
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.18 }}
        style={{ background: '#0f0f0f', border: `1px solid ${G.cardBdr}`, borderRadius: '14px', padding: '22px', width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <span style={{ fontSize: '14px', fontWeight: 400, color: G.textPri }}>{title}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: G.textSec, display: 'flex' }}><X size={15} /></button>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

// ─── Copy button ───────────────────────────────────────────────────────────────
function CopyBtn({ text, size = 13 }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button onClick={copy} title="Copy" style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? G.green : G.textSec, display: 'flex', padding: '2px', transition: 'color 0.2s' }}>
      {copied ? <CheckCircle2 size={size} /> : <Copy size={size} />}
    </button>
  )
}

// ─── Code snippet block ───────────────────────────────────────────────────────
function CodeBlock({ label, value }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ fontSize: '10px', color: G.textSec, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '5px' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${G.cardBdr}`, borderRadius: '8px', padding: '9px 12px' }}>
        <code style={{ flex: 1, fontSize: '11px', fontFamily: 'monospace', color: G.green, wordBreak: 'break-all' }}>{value}</code>
        <CopyBtn text={value} />
      </div>
    </div>
  )
}

// ─── New API Key creation modal ───────────────────────────────────────────────
function CreateKeyModal({ open, onClose, workflows, onCreated }) {
  const [label, setLabel]           = useState('')
  const [workflowId, setWorkflowId] = useState('')
  const [saving, setSaving]         = useState(false)
  const [created, setCreated]       = useState(null) // holds { apiKey, keyPrefix }

  const submit = async () => {
    setSaving(true)
    try {
      const result = await n8nAPI.createKey({ label: label || undefined, workflowId: workflowId || undefined, source: 'n8n' })
      setCreated(result)
      onCreated()
    } catch (e) {
      toast.error(e.message || 'Failed to create key')
    } finally {
      setSaving(false)
    }
  }

  const close = () => {
    setCreated(null)
    setLabel('')
    setWorkflowId('')
    onClose()
  }

  return (
    <Modal open={open} title={created ? '🔑 API Key Created' : 'Create n8n API Key'} onClose={close} width="480px">
      {created ? (
        <div>
          <div style={{ background: G.greenDim, border: `1px solid ${G.greenBdr}`, borderRadius: '10px', padding: '12px 14px', marginBottom: '16px', fontSize: '12px', color: G.green, display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '1px' }} />
            Copy your API key now — it will never be shown again.
          </div>
          <CodeBlock label="Your API Key" value={created.apiKey} />
          <CodeBlock label="Start Webhook URL" value={`${API_BASE}/integrations/n8n/{workflowId}/start`} />
          <CodeBlock label="End Webhook URL" value={`${API_BASE}/integrations/n8n/{workflowId}/runs/{runId}/end`} />
          <CodeBlock label="Header" value="X-Api-Key: <your-key>" />
          <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'flex-end' }}>
            <Btn onClick={close} variant="primary" icon={CheckCircle2}>Done</Btn>
          </div>
        </div>
      ) : (
        <div>
          <DarkInput label="Label (optional)" placeholder="e.g. n8n production" value={label} onChange={setLabel} />
          <DarkSelect
            label="Scope to workflow (optional)"
            value={workflowId}
            onChange={setWorkflowId}
            options={workflows.map(w => ({ value: w.id, label: w.name }))}
          />
          <div style={{ fontSize: '11px', color: G.textSec, background: 'rgba(255,255,255,0.03)', border: `1px solid ${G.cardBdr}`, borderRadius: '8px', padding: '10px 12px', marginBottom: '16px', lineHeight: 1.6 }}>
            Leave workflow unset to allow this key to trigger <strong style={{ color: G.textPri }}>any</strong> workflow you own.
          </div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Btn onClick={close}>Cancel</Btn>
            <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? RefreshCw : Key}>
              {saving ? 'Creating…' : 'Create Key'}
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  )
}

// ─── API Key row ───────────────────────────────────────────────────────────────
function KeyRow({ apiKey, workflows, onRevoke, index }) {
  const [revoking, setRevoking] = useState(false)

  const wfName = apiKey.workflowId
    ? (workflows.find(w => w.id === apiKey.workflowId)?.name ?? apiKey.workflowId.slice(0, 8) + '…')
    : 'All workflows'

  const revoke = async () => {
    if (!window.confirm('Revoke this API key? n8n workflows using it will stop working.')) return
    setRevoking(true)
    try {
      await n8nAPI.revokeKey(apiKey.id)
      toast.success('API key revoked')
      onRevoke(apiKey.id)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setRevoking(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto',
        alignItems: 'center', gap: '12px',
        padding: '12px 18px',
        borderBottom: `1px solid ${G.divider}`,
      }}
    >
      {/* Label + prefix */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: G.greenDim, border: `1px solid ${G.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Key size={12} color={G.green} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '12px', color: G.textPri, fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {apiKey.label || 'Unlabelled key'}
          </div>
          <div style={{ fontSize: '10px', color: G.textSec, fontFamily: 'monospace', marginTop: '1px' }}>{apiKey.keyPrefix}…</div>
        </div>
      </div>

      {/* Scope */}
      <div style={{ fontSize: '11px', color: G.textSec, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wfName}</div>

      {/* Created at */}
      <div style={{ fontSize: '11px', color: G.textSec }}>
        {apiKey.createdAt ? new Date(apiKey.createdAt).toLocaleDateString() : '—'}
      </div>

      {/* Actions */}
      <button
        onClick={revoke}
        disabled={revoking}
        title="Revoke key"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: G.red, display: 'flex', padding: '4px', opacity: revoking ? 0.4 : 1, transition: 'opacity 0.15s' }}
      >
        <Trash2 size={13} />
      </button>
    </motion.div>
  )
}

// ─── Setup guide step ─────────────────────────────────────────────────────────
function SetupStep({ number, title, children }) {
  return (
    <div style={{ display: 'flex', gap: '14px', marginBottom: '20px' }}>
      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: G.greenDim, border: `1px solid ${G.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '11px', color: G.green, fontWeight: 500 }}>
        {number}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '12px', fontWeight: 400, color: G.textPri, marginBottom: '6px' }}>{title}</div>
        <div style={{ fontSize: '11px', color: G.textSec, lineHeight: 1.7 }}>{children}</div>
      </div>
    </div>
  )
}

// ─── Test connection panel ────────────────────────────────────────────────────
function TestConnectionPanel({ apiKeys }) {
  const [selectedKey, setSelectedKey] = useState('')
  const [testing, setTesting]         = useState(false)
  const [result, setResult]           = useState(null)

  const test = async () => {
    if (!selectedKey) { toast.error('Enter an API key to test'); return }
    setTesting(true)
    setResult(null)
    try {
      const res = await n8nAPI.testConn(selectedKey)
      setResult({ ok: res.status === 'ok', data: res })
    } catch {
      setResult({ ok: false, data: null })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', paddingBottom: '12px', borderBottom: `1px solid ${G.divider}` }}>
        <Terminal size={13} color={G.green} />
        <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Test Connection</span>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <input
          placeholder="Paste your n8n API key…"
          value={selectedKey}
          onChange={e => setSelectedKey(e.target.value)}
          style={{ flex: 1, background: 'rgba(255,255,255,0.035)', border: `1px solid ${G.cardBdr}`, borderRadius: '8px', padding: '7px 12px', color: G.textPri, fontSize: '12px', fontFamily: G.font, outline: 'none' }}
        />
        <Btn onClick={test} disabled={testing || !selectedKey} variant="primary" icon={testing ? RefreshCw : Zap}>
          {testing ? 'Testing…' : 'Test'}
        </Btn>
      </div>
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              padding: '10px 14px', borderRadius: '8px',
              background: result.ok ? G.greenDim : G.redDim,
              border: `1px solid ${result.ok ? G.greenBdr : G.redBdr}`,
              fontSize: '11px', color: result.ok ? G.green : G.red,
              display: 'flex', alignItems: 'center', gap: '7px',
            }}
          >
            {result.ok ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
            {result.ok ? `Connected ✓ — owner ${result.data?.ownerId}` : 'Connection failed — check your API key'}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function N8nIntegrationPage() {
  const [apiKeys, setApiKeys]         = useState([])
  const [workflows, setWorkflows]     = useState([])
  const [loading, setLoading]         = useState(true)
  const [showCreate, setShowCreate]   = useState(false)
  const [activeTab, setActiveTab]     = useState('keys') // 'keys' | 'guide'

  const loadKeys = useCallback(async () => {
    setLoading(true)
    try {
      const keys = await n8nAPI.listKeys()
      setApiKeys(Array.isArray(keys) ? keys : keys?.content ?? [])
    } catch (e) {
      toast.error('Failed to load API keys')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadWorkflows = useCallback(async () => {
    try {
      const data = await apiFetch('/v1/workflows?page=0&size=100')
      setWorkflows(data?.content ?? (Array.isArray(data) ? data : []))
    } catch {}
  }, [])

  useEffect(() => { loadKeys(); loadWorkflows() }, [loadKeys, loadWorkflows])

  const removeKey = (id) => setApiKeys(prev => prev.filter(k => k.id !== id))

  const BASE = `${API_BASE}/integrations/n8n`

  return (

    
    <div style={{ fontFamily: G.font, color: G.textPri }}>

      <Helmet>
  <title>n8n Integration | OpsSafe</title>
  <meta name="description" content="Connect your n8n workflows to OpsSafe using API keys and webhooks. Manage keys, view setup guides, and test connections — no JWT required." />
</Helmet>

      {/* ── Page header ── */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <div style={{ width: '32px', height: '32px', background: G.greenDim, border: `1px solid ${G.greenBdr}`, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PlugZap size={15} color={G.green} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: 300, letterSpacing: '-0.3px' }}>n8n Integration</span>
          <Pill color="green">Beta</Pill>
        </div>
        <p style={{ fontSize: '12px', color: G.textSec, margin: 0 }}>
          Connect your n8n workflows to OpsSafe using API keys and webhooks — no JWT required.
        </p>
      </div>

      {/* ── Stats bar ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
        {[
          { label: 'Active Keys',      value: apiKeys.length,                     icon: Key,      accent: G.green },
          { label: 'Scoped to Workflow', value: apiKeys.filter(k => k.workflowId).length, icon: Shield,   accent: G.blue  },
          { label: 'Global Keys',      value: apiKeys.filter(k => !k.workflowId).length, icon: Globe,    accent: G.amber },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '10px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '30px', height: '30px', background: `${s.accent}12`, border: `1px solid ${s.accent}25`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={13} color={s.accent} />
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 300, color: G.textPri, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '10px', color: G.textSec, marginTop: '3px' }}>{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Tab bar ── */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: `1px solid ${G.divider}`, paddingBottom: '1px' }}>
        {[
          { id: 'keys',  label: 'API Keys',    icon: Key      },
          { id: 'guide', label: 'Setup Guide', icon: Terminal },
          { id: 'test',  label: 'Test',        icon: Zap      },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '7px 13px', borderRadius: '7px 7px 0 0',
              background: activeTab === tab.id ? G.greenDim : 'transparent',
              border: activeTab === tab.id ? `1px solid ${G.greenBdr}` : '1px solid transparent',
              borderBottomColor: 'transparent',
              color: activeTab === tab.id ? G.green : G.textSec,
              fontSize: '12px', cursor: 'pointer', fontFamily: G.font,
              transition: 'all 0.15s',
            }}
          >
            <tab.icon size={11} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── API Keys tab ── */}
      <AnimatePresence mode="wait">
        {activeTab === 'keys' && (
          <motion.div key="keys" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', overflow: 'hidden' }}>

              {/* Table header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: `1px solid ${G.divider}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Key size={12} color={G.green} />
                  <span style={{ fontSize: '13px', fontWeight: 400 }}>API Keys</span>
                  <span style={{ fontSize: '10px', color: G.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${G.cardBdr}`, borderRadius: '99px', padding: '1px 7px' }}>
                    {apiKeys.length}
                  </span>
                </div>
                <Btn onClick={() => setShowCreate(true)} variant="primary" icon={Plus} size="sm">New Key</Btn>
              </div>

              {/* Column headers */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', padding: '8px 18px', borderBottom: `1px solid ${G.divider}` }}>
                {['Key / Label', 'Scope', 'Created', ''].map(h => (
                  <span key={h} style={{ fontSize: '10px', color: G.textSec, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</span>
                ))}
              </div>

              {loading ? (
                <div style={{ padding: '32px', textAlign: 'center', fontSize: '12px', color: G.textSec, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} /> Loading…
                </div>
              ) : apiKeys.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                  <Key size={24} color={G.textHint} style={{ marginBottom: '10px' }} />
                  <div style={{ fontSize: '13px', color: G.textSec, marginBottom: '6px' }}>No API keys yet</div>
                  <div style={{ fontSize: '11px', color: G.textHint, marginBottom: '14px' }}>Create a key to start sending webhook events from n8n</div>
                  <Btn onClick={() => setShowCreate(true)} variant="primary" icon={Plus}>Create your first key</Btn>
                </div>
              ) : (
                apiKeys.map((k, i) => (
                  <KeyRow key={k.id} apiKey={k} workflows={workflows} onRevoke={removeKey} index={i} />
                ))
              )}
            </div>
          </motion.div>
        )}

        {/* ── Setup Guide tab ── */}
        {activeTab === 'guide' && (
          <motion.div key="guide" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>

              {/* Steps */}
              <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', paddingBottom: '12px', borderBottom: `1px solid ${G.divider}` }}>
                  <Activity size={13} color={G.green} />
                  <span style={{ fontSize: '13px', fontWeight: 400 }}>Quick Start</span>
                </div>
                <SetupStep number="1" title="Create an API Key">
                  Go to the <strong style={{ color: G.textPri }}>API Keys</strong> tab and click <strong style={{ color: G.textPri }}>New Key</strong>. Optionally scope it to a specific workflow.
                </SetupStep>
                <SetupStep number="2" title="Add HTTP Request node in n8n">
                  In your n8n workflow, add an <strong style={{ color: G.textPri }}>HTTP Request</strong> node. Set method to <code style={{ color: G.green }}>POST</code> and paste the start URL below.
                </SetupStep>
                <SetupStep number="3" title="Set the X-Api-Key header">
                  In the HTTP Request node, under <strong style={{ color: G.textPri }}>Headers</strong>, add:<br />
                  <code style={{ color: G.green, fontSize: '11px' }}>X-Api-Key: {'<your-api-key>'}</code>
                </SetupStep>
                <SetupStep number="4" title="Call the End webhook when done">
                  At the end of your n8n workflow, add a second HTTP Request node pointing to the <strong style={{ color: G.textPri }}>end URL</strong>, passing the <code style={{ color: G.green }}>runId</code> from the start response.
                </SetupStep>
                <SetupStep number="5" title="Test your connection">
                  Switch to the <strong style={{ color: G.textPri }}>Test</strong> tab to verify your API key is working before going live.
                </SetupStep>
              </div>

              {/* Endpoint reference */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', paddingBottom: '10px', borderBottom: `1px solid ${G.divider}` }}>
                    <Globe size={13} color={G.green} />
                    <span style={{ fontSize: '13px', fontWeight: 400 }}>Endpoint Reference</span>
                  </div>
                  {[
                    { method: 'POST', label: 'Start Run',    url: `${BASE}/{workflowId}/start`           },
                    { method: 'POST', label: 'End Run',      url: `${BASE}/{workflowId}/runs/{runId}/end` },
                    { method: 'POST', label: 'Test Connect', url: `${BASE}/test`                         },
                  ].map(ep => (
                    <div key={ep.label} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                        <span style={{ fontSize: '9px', padding: '1px 7px', borderRadius: '99px', background: G.greenDim, border: `1px solid ${G.greenBdr}`, color: G.green, fontWeight: 600, letterSpacing: '0.04em' }}>{ep.method}</span>
                        <span style={{ fontSize: '11px', color: G.textSec }}>{ep.label}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', border: `1px solid ${G.cardBdr}`, borderRadius: '7px', padding: '7px 10px' }}>
                        <code style={{ flex: 1, fontSize: '10px', color: G.green, fontFamily: 'monospace', wordBreak: 'break-all' }}>{ep.url}</code>
                        <CopyBtn text={ep.url} size={11} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Payload reference */}
                <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', paddingBottom: '10px', borderBottom: `1px solid ${G.divider}` }}>
                    <Terminal size={13} color={G.green} />
                    <span style={{ fontSize: '13px', fontWeight: 400 }}>Payload Examples</span>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '10px', color: G.textSec, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '5px' }}>Start Run Body</div>
                    <pre style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${G.cardBdr}`, borderRadius: '7px', padding: '10px', fontSize: '10px', color: G.textPri, margin: 0, overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.6 }}>{`{
  "idempotency_key": "exec-123",
  "timestamp": "2025-01-01T12:00:00Z",
  "input_payload": { "key": "value" },
  "n8n_execution_id": "exec-123"
}`}</pre>
                  </div>
                  <div>
                    <div style={{ fontSize: '10px', color: G.textSec, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '5px' }}>End Run Body</div>
                    <pre style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${G.cardBdr}`, borderRadius: '7px', padding: '10px', fontSize: '10px', color: G.textPri, margin: 0, overflowX: 'auto', fontFamily: 'monospace', lineHeight: 1.6 }}>{`{
  "status": "SUCCESS",
  "output_payload": { "result": "ok" },
  "error_message": null,
  "idempotency_key": "exec-123-end"
}`}</pre>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Test tab ── */}
        {activeTab === 'test' && (
          <motion.div key="test" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <TestConnectionPanel apiKeys={apiKeys} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Create key modal ── */}
      <AnimatePresence>
        {showCreate && (
          <CreateKeyModal
            open={showCreate}
            onClose={() => setShowCreate(false)}
            workflows={workflows}
            onCreated={loadKeys}
          />
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}