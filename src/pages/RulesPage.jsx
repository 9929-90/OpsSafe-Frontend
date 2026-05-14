import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Trash2, RefreshCw, X, ChevronLeft, ChevronRight,
  Zap, Clock, Activity, Database, ToggleLeft, ToggleRight,
  AlertTriangle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { ruleAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Helmet } from 'react-helmet'


// ─── Design tokens (matches existing app palette) ─────────────────────────────
const C = {
  bg:        '#0a0a0a',
  bgCard:    'rgba(255,255,255,0.02)',
  bgCard2:   'rgba(255,255,255,0.04)',
  border:    'rgba(255,255,255,0.06)',
  border2:   'rgba(255,255,255,0.1)',
  textPri:   '#e5e7eb',
  textSec:   '#6b7280',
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
  violet:    '#a78bfa',
  violetBg:  'rgba(167,139,250,0.1)',
  violetBdr: 'rgba(167,139,250,0.25)',
}

const RULE_TYPE_META = {
  TIME:   { label: 'Time',   color: C.violet, bg: C.violetBg, bdr: C.violetBdr, icon: Clock    },
  STATUS: { label: 'Status', color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr,  icon: Activity },
  DATA:   { label: 'Data',   color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr,   icon: Database },
}

const OPERATORS = [
  { value: 'GT',          label: '> Greater than'       },
  { value: 'GTE',         label: '>= Greater or equal'  },
  { value: 'LT',          label: '< Less than'           },
  { value: 'LTE',         label: '<= Less or equal'     },
  { value: 'EQ',          label: '= Equal'              },
  { value: 'NEQ',         label: '≠ Not equal'          },
  { value: 'IS_NULL',     label: 'Is null'              },
  { value: 'IS_NOT_NULL', label: 'Is not null'          },
]

const OPERATORS_BY_TYPE = {
  TIME:   ['GT', 'GTE', 'LT', 'LTE'],
  STATUS: ['GT', 'GTE', 'EQ'],
  DATA:   ['GT', 'GTE', 'LT', 'LTE', 'EQ', 'NEQ', 'IS_NULL', 'IS_NOT_NULL'],
}

// ─── Shared atoms ──────────────────────────────────────────────────────────────
const card = {
  background:   C.bgCard,
  border:       `1px solid ${C.border}`,
  borderRadius: '12px',
}

function DarkInput({ label, placeholder, value, onChange, type = 'text' }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', color: C.textSec, marginBottom: '5px' }}>{label}</label>}
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', boxSizing: 'border-box',
          background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border2}`,
          borderRadius: '8px', padding: '8px 12px',
          color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
          outline: 'none',
        }}
      />
    </div>
  )
}

function DarkSelect({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', color: C.textSec, marginBottom: '5px' }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border2}`,
          borderRadius: '8px', padding: '8px 12px',
          color: value ? C.textPri : C.textSec,
          fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none',
        }}>
        <option value="">Select…</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: C.textSec, fontSize: '13px', gap: '8px', alignItems: 'center' }}>
      <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Loading…
    </div>
  )
}

// ─── Create Rule Modal ────────────────────────────────────────────────────────
function CreateRuleModal({ open, onClose, onCreated }) {
  const empty = {
    workflowId:     '',
    ruleName:       '',
    ruleType:       'TIME',
    fieldPath:      '',
    operator:       'GT',
    thresholdValue: '',
    active:         true,
  }
  const [form, setForm]       = useState(empty)
  const [saving, setSaving]   = useState(false)
  const set = k => v => setForm(p => ({ ...p, [k]: v }))

  useEffect(() => {
    if (!OPERATORS_BY_TYPE[form.ruleType]?.includes(form.operator)) {
      setForm(p => ({ ...p, operator: OPERATORS_BY_TYPE[p.ruleType][0] }))
    }
  }, [form.ruleType])

  const submit = async () => {
    if (!form.workflowId.trim()) { toast.error('Workflow ID is required'); return }
    if (!form.ruleName.trim())   { toast.error('Rule name is required'); return }
    if (!form.operator)          { toast.error('Operator is required'); return }
    if (form.operator !== 'IS_NULL' && form.operator !== 'IS_NOT_NULL' && !form.thresholdValue.trim()) {
      toast.error('Threshold value is required'); return
    }
    if (form.ruleType === 'DATA' && !form.fieldPath.trim()) {
      toast.error('Field path is required for DATA rules'); return
    }
    setSaving(true)
    try {
      await ruleAPI.create(form)
      toast.success('Rule created')
      onCreated()
      onClose()
      setForm(empty)
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to create rule')
    } finally { setSaving(false) }
  }

  if (!open) return null
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        style={{ background: '#111', border: `1px solid ${C.border2}`, borderRadius: '14px', padding: '22px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <p style={{ fontSize: '15px', fontWeight: 500, color: '#fff', margin: 0 }}>New Rule</p>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex' }}>
            <X size={16} />
          </button>
        </div>

        <DarkInput  label="Workflow ID (UUID)" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value={form.workflowId} onChange={set('workflowId')} />
        <DarkInput  label="Rule name"          placeholder="e.g. Duration too long"              value={form.ruleName}   onChange={set('ruleName')} />

        <DarkSelect label="Rule type" value={form.ruleType} onChange={set('ruleType')}
          options={[
            { value: 'TIME',   label: 'Time   — duration / no-run checks' },
            { value: 'STATUS', label: 'Status — failed run count'         },
            { value: 'DATA',   label: 'Data   — JSON output field'        },
          ]}
        />

        {form.ruleType === 'DATA' && (
          <DarkInput label="Field path (dot-notation)" placeholder="output.status" value={form.fieldPath} onChange={set('fieldPath')} />
        )}

        <DarkSelect label="Operator" value={form.operator} onChange={set('operator')}
          options={OPERATORS.filter(o => OPERATORS_BY_TYPE[form.ruleType].includes(o.value))}
        />

        {form.operator !== 'IS_NULL' && form.operator !== 'IS_NOT_NULL' && (
          <DarkInput
            label={
              form.ruleType === 'TIME'   ? 'Threshold (milliseconds)' :
              form.ruleType === 'STATUS' ? 'Threshold (failed run count)' :
              'Threshold value'
            }
            placeholder={
              form.ruleType === 'TIME'   ? 'e.g. 300000 = 5 minutes' :
              form.ruleType === 'STATUS' ? 'e.g. 3' :
              'e.g. ERROR'
            }
            value={form.thresholdValue}
            onChange={set('thresholdValue')}
          />
        )}

        {/* Active toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <span style={{ fontSize: '12px', color: C.textSec }}>Active on creation</span>
          {/* FIX: was form.isActive (undefined) — now correctly uses form.active for both color and toggle */}
          <button onClick={() => set('active')(!form.active)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: form.active ? C.green : C.textSec }}>
            {form.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '7px 14px', borderRadius: '8px', background: C.bgCard2, border: `1px solid ${C.border2}`, color: C.textPri, fontSize: '13px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
            Cancel
          </button>
          <button onClick={submit} disabled={saving} style={{ padding: '7px 14px', borderRadius: '8px', background: C.greenBg, border: `1px solid ${C.greenBdr}`, color: C.green, fontSize: '13px', cursor: saving ? 'not-allowed' : 'pointer', fontFamily: "'DM Sans', sans-serif", opacity: saving ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={12} /> {saving ? 'Creating…' : 'Create Rule'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Rule Row ─────────────────────────────────────────────────────────────────
function RuleRow({ rule, onDelete, onToggle, index }) {
  const meta  = RULE_TYPE_META[rule.ruleType] || RULE_TYPE_META.DATA
  const Icon  = meta.icon
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState(false)

  const handleDelete = async () => {
    if (!window.confirm('Delete this rule? This cannot be undone.')) return
    setDeleting(true)
    try {
      await ruleAPI.delete(rule.id)
      toast.success('Rule deleted')
      onDelete(rule.id)
    } catch { toast.error('Failed to delete rule') }
    finally { setDeleting(false) }
  }

  const handleToggle = async () => {
    setToggling(true)
    try {
await ruleAPI.update(rule.id, { isActive: !rule.active })
      toast.success(rule.active ? 'Rule deactivated' : 'Rule activated')
      onToggle(rule.id, !rule.active)
    } catch { toast.error('Failed to update rule') }
    finally { setToggling(false) }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
      }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: meta.bg, border: `1px solid ${meta.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={13} color={meta.color} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '13px', fontWeight: 400, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {rule.ruleName}
          </div>
          <div style={{ fontSize: '11px', color: C.textSec, marginTop: '2px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ color: meta.color }}>{rule.ruleType}</span>
            <span>·</span>
            <span>{rule.operator}</span>
            <span>·</span>
            <span>{rule.thresholdValue}</span>
            {rule.fieldPath && <><span>·</span><span style={{ fontFamily: 'monospace', color: C.blue }}>{rule.fieldPath}</span></>}
          </div>
          <div style={{ fontSize: '10px', color: C.textSec, marginTop: '2px', fontFamily: 'monospace' }}>
            {rule.workflowId?.slice(0, 8)}…
          </div>
        </div>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <span style={{
          fontSize: '10px', padding: '2px 9px', borderRadius: '99px',
          background: rule.active ? C.greenBg  : C.bgCard2,
          border:     `1px solid ${rule.active ? C.greenBdr : C.border2}`,
          color:      rule.active ? C.green  : C.textSec,
        }}>
          {rule.active ? 'Active' : 'Off'}
        </span>

        <button
          onClick={handleToggle} disabled={toggling}
          title={rule.active ? 'Deactivate' : 'Activate'}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: rule.active ? C.green : C.textSec, display: 'flex', padding: '4px', opacity: toggling ? 0.5 : 1 }}
        >
          {rule.active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
        </button>

        <button
          onClick={handleDelete} disabled={deleting}
          title="Delete rule"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.red, display: 'flex', padding: '4px', opacity: deleting ? 0.5 : 1 }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </motion.div>
  )
}

// ─── Type filter tabs ─────────────────────────────────────────────────────────
function TypeTab({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      fontSize: '11px', padding: '4px 10px', borderRadius: '99px', cursor: 'pointer',
      fontFamily: "'DM Sans', sans-serif", border: '1px solid',
      borderColor: active ? C.greenBdr : C.border,
      background:  active ? C.greenBg  : 'transparent',
      color:       active ? C.green    : C.textSec,
    }}>
      {label}
    </button>
  )
}

// ─── Main RulesPage ───────────────────────────────────────────────────────────
export default function RulesPage() {
  const { user } = useAuth()
  const [rules,      setRules]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')
  const [page,       setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const PAGE_SIZE = 15

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: PAGE_SIZE, sort: 'createdAt,desc' }
      const res    = await ruleAPI.list(params)
      const data   = res.data?.data ?? res.data
      setRules(data?.content ?? (Array.isArray(data) ? data : []))
      setTotalPages(data?.totalPages ?? 1)
    } catch { toast.error('Failed to load rules') }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  const handleDelete = (id) => setRules(prev => prev.filter(r => r.id !== id))
  const handleToggle = (id, newActive) =>
    setRules(prev => prev.map(r => r.id === id ? { ...r, active: newActive } : r))

  const filtered = typeFilter
    ? rules.filter(r => r.ruleType === typeFilter)
    : rules

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        input::placeholder { color: #374151; }
        input:focus, select:focus { border-color: rgba(34,197,94,0.4) !important; }
        select option { background: #111; color: #e5e7eb; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
      `}</style>


      <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'DM Sans', sans-serif", color: '#fff', padding: '28px' }}>

        <Helmet>
  <title>Rules | OpsSafe</title>
  <meta name="description" content="Define and manage workflow monitoring rules in OpsSafe. Set conditions, thresholds, and triggers to catch failures before they impact your operations." />
</Helmet>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '18px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>Rule Engine</p>
            <p style={{ fontSize: '12px', color: C.textSec, marginTop: '3px' }}>
              Define custom conditions on workflows to trigger alerts automatically.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', background: C.greenBg, border: `1px solid ${C.greenBdr}`, color: C.green, fontSize: '13px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}
          >
            <Plus size={13} /> New Rule
          </button>
        </motion.div>

        {/* Type filter + count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['', 'TIME', 'STATUS', 'DATA'].map(t => (
              <TypeTab key={t} label={t || 'All'} active={typeFilter === t} onClick={() => setTypeFilter(t)} />
            ))}
          </div>
          <span style={{ fontSize: '12px', color: C.textSec }}>{filtered.length} rule{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Rules table */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ ...card, overflow: 'hidden' }}>

          {/* Table header */}
          <div style={{
            display: 'flex', alignItems: 'center', padding: '12px 20px',
            borderBottom: `1px solid ${C.border}`,
            fontSize: '11px', fontWeight: 400, color: C.textSec, textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            <div style={{ flex: 1 }}>Rule / Condition</div>
            <div style={{ flexShrink: 0 }}>Status / Actions</div>
          </div>

          {loading ? <Spinner /> : filtered.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <AlertTriangle size={24} color={C.border} style={{ display: 'block', margin: '0 auto 12px' }} />
              <p style={{ fontSize: '13px', color: C.textSec }}>No rules found.</p>
              <p style={{ fontSize: '12px', color: C.textSec, marginTop: '4px' }}>Create your first rule to start monitoring workflow conditions.</p>
            </div>
          ) : (
            <div>
              {filtered.map((rule, i) => (
                <RuleRow key={rule.id} rule={rule} index={i} onDelete={handleDelete} onToggle={handleToggle} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', padding: '12px 20px', borderTop: `1px solid ${C.border}` }}>
              <span style={{ fontSize: '11px', color: C.textSec }}>Page {page + 1} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page === 0 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page === 0 ? 0.4 : 1 }}>
                <ChevronLeft size={12} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: '6px', padding: '4px 8px', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', color: C.textSec, display: 'flex', opacity: page >= totalPages - 1 ? 0.4 : 1 }}>
                <ChevronRight size={12} />
              </button>
            </div>
          )}
        </motion.div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          {Object.entries(RULE_TYPE_META).map(([type, meta]) => {
            const Icon = meta.icon
            return (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: C.textSec }}>
                <Icon size={11} color={meta.color} />
                <span style={{ color: meta.color }}>{meta.label}</span>
                <span>— {type === 'TIME' ? 'run duration / no-run period' : type === 'STATUS' ? 'failed run count' : 'JSON output field value'}</span>
              </div>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {showCreate && <CreateRuleModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={load} />}
      </AnimatePresence>
    </>
  )
}