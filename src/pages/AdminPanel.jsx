import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, ShieldCheck, ClipboardList, LayoutDashboard,
  LogOut, User, RefreshCw, Plus, Search, X, ChevronRight,
  Activity, CheckCircle2, AlertTriangle, UserX,
  LayoutGrid, Bell, BellOff, Zap, Mail, Hash,
  Trash2, Clock, XCircle, ChevronLeft, BellRing, Loader2, PlugZap, CreditCard, Building2 
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Helmet } from 'react-helmet'
import WorkflowObservabilityPanel from './WorkflowObservabilityPanel'
  import { ShieldAlert  } from 'lucide-react'
import ViolationsPage from './ViolationPage'
import RulesPage from './RulesPage'
import N8nIntegrationPage from './N8nIntegrationPage'
import BillingPage from './BillingPage'
import OrganizationPage from './OrganizationPage'





// ─── API ──────────────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:8081/api'

function getToken() {
  return localStorage.getItem('accessToken') || null
}

async function api(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Request failed')
  return json.data
}

// Axios-style wrapper for alert APIs (consistent with api.js)
async function alertApi(path, options = {}) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.message || 'Request failed')
  // Support both { data: [...] } and direct array/page responses
  return json.data ?? json
}

// ─── Design tokens ────────────────────────────────────────────────────────────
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
  violet:    '#a78bfa',
  violetBg:  'rgba(167,139,250,0.1)',
  violetBdr: 'rgba(167,139,250,0.25)',
}

const card = {
  background:   C.bgCard,
  border:       `1px solid ${C.border}`,
  borderRadius: '12px',
}

// ─── Alert metadata maps ──────────────────────────────────────────────────────
const STATUS_META = {
  SENT:    { color: C.green,  bg: C.greenBg,  bdr: C.greenBdr,  icon: CheckCircle2 },
  FAILED:  { color: C.red,    bg: C.redBg,    bdr: C.redBdr,    icon: XCircle      },
  PENDING: { color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr,  icon: Clock        },
}

const TYPE_META = {
  RUN_FAILED:   { label: 'Run Failed',   color: C.red,    icon: XCircle      },
  SLA_BREACHED: { label: 'SLA Breached', color: C.amber,  icon: AlertTriangle },
  RUN_TIMEOUT:  { label: 'Timeout',      color: C.violet, icon: Clock        },
}

// ─── Shared Atoms ─────────────────────────────────────────────────────────────
function Badge({ children, color = 'blue' }) {
  const map = {
    green:  { bg: C.greenBg,  bdr: C.greenBdr,  txt: C.green  },
    amber:  { bg: C.amberBg,  bdr: C.amberBdr,  txt: C.amber  },
    red:    { bg: C.redBg,    bdr: C.redBdr,    txt: C.red    },
    blue:   { bg: C.blueBg,   bdr: C.blueBdr,   txt: C.blue   },
    violet: { bg: C.violetBg, bdr: C.violetBdr, txt: C.violet },
    gray:   { bg: 'rgba(255,255,255,0.06)', bdr: C.border2, txt: C.textSec },
  }
  const t = map[color] || map.blue
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      fontSize: '11px', fontWeight: 400, textTransform: 'capitalize',
      padding: '2px 10px', borderRadius: '99px',
      background: t.bg, border: `1px solid ${t.bdr}`, color: t.txt,
    }}>{children}</span>
  )
}

function Btn({ children, onClick, variant = 'default', size = 'md', disabled, icon: Icon, style: sx = {} }) {
  const sm = size === 'sm'
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: sm ? '4px 10px' : '7px 14px',
    fontSize: sm ? '12px' : '13px', fontWeight: 400,
    border: `1px solid ${variant === 'danger' ? C.redBdr : variant === 'primary' ? C.greenBdr : C.border2}`,
    borderRadius: '8px', cursor: disabled ? 'not-allowed' : 'pointer',
    background: variant === 'danger' ? C.redBg : variant === 'primary' ? C.greenBg : C.bgCard2,
    color: variant === 'danger' ? C.red : variant === 'primary' ? C.green : C.textPri,
    opacity: disabled ? 0.45 : 1, fontFamily: "'DM Sans', sans-serif",
    transition: 'opacity 0.15s', ...sx,
  }
  return (
    <button style={base} onClick={onClick} disabled={disabled}>
      {Icon && <Icon size={12} />}
      {children}
    </button>
  )
}

function DarkInput({ placeholder, value, onChange, type = 'text', label }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '12px', color: C.textSec, marginBottom: '5px', fontWeight: 400 }}>{label}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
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
          color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none',
        }}>
        <option value="">Select…</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem', color: C.textSec, fontSize: '13px', gap: '8px' }}>
      <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Loading…
    </div>
  )
}

function SectionLabel({ children }) {
  return <p style={{ fontSize: '11px', fontWeight: 400, color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>{children}</p>
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function Modal({ open, title, onClose, children, width = '460px' }) {
  if (!open) return null
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        style={{ background: '#111', border: `1px solid ${C.border2}`, borderRadius: '14px', padding: '22px', width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <p style={{ fontSize: '15px', fontWeight: 500, color: '#fff', margin: 0 }}>{title}</p>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec, display: 'flex' }}>
            <X size={16} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

function ChartTooltip({ active, payload, label }) {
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

// ─── Overview Page ────────────────────────────────────────────────────────────
function OverviewPage({ role, userName }) {
  const prefix = role === 'SUPERADMIN' ? 'superadmin' : 'admin'
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api(`/${prefix}/dashboard/stats`)
      .then(setStats)
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [prefix])

  const areaData = stats ? [
    { label: 'Total',    value: stats.totalUsers    || 0 },
    { label: 'Active',   value: stats.activeUsers   || 0 },
    { label: 'Verified', value: stats.verifiedUsers || 0 },
    { label: 'Inactive', value: stats.inactiveUsers || 0 },
  ] : []

  const metricCards = stats
    ? (role === 'SUPERADMIN'
      ? [
          { label: 'Total users',   value: stats.totalUsers,     icon: Users,         color: C.blue,  bg: C.blueBg,  bdr: C.blueBdr  },
          { label: 'Total admins',  value: stats.totalAdmins,    icon: ShieldCheck,   color: C.amber, bg: C.amberBg, bdr: C.amberBdr },
          { label: 'Active',        value: stats.activeUsers,    icon: CheckCircle2,  color: C.green, bg: C.greenBg, bdr: C.greenBdr },
          { label: 'Inactive',      value: stats.inactiveUsers,  icon: UserX,         color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
          { label: 'Verified',      value: stats.verifiedUsers,  icon: Activity,      color: C.green, bg: C.greenBg, bdr: C.greenBdr },
          { label: 'Unverified',    value: stats.unverifiedUsers,icon: AlertTriangle, color: C.amber, bg: C.amberBg, bdr: C.amberBdr },
          { label: 'Audit entries', value: stats.totalAuditLogs, icon: ClipboardList, color: C.blue,  bg: C.blueBg,  bdr: C.blueBdr  },
        ]
      : [
          { label: 'Total users', value: stats.totalUsers,     icon: Users,         color: C.blue,  bg: C.blueBg,  bdr: C.blueBdr  },
          { label: 'Active',      value: stats.activeUsers,    icon: CheckCircle2,  color: C.green, bg: C.greenBg, bdr: C.greenBdr },
          { label: 'Inactive',    value: stats.inactiveUsers,  icon: UserX,         color: C.red,   bg: C.redBg,   bdr: C.redBdr   },
          { label: 'Verified',    value: stats.verifiedUsers,  icon: Activity,      color: C.green, bg: C.greenBg, bdr: C.greenBdr },
          { label: 'Unverified',  value: stats.unverifiedUsers,icon: AlertTriangle, color: C.amber, bg: C.amberBg, bdr: C.amberBdr },
        ])
    : []

  return (
    <div>

       <Helmet>
      <title>Overview | OpsSafe Admin</title>
      <meta name="description" content="Live snapshot of platform stats including users, admins, and activity." />
    </Helmet>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ marginBottom: '24px' }}>
        <p style={{ fontSize: '18px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>
          Good day, {userName?.split(' ')[0]} 👋
        </p>
        <p style={{ fontSize: '12px', color: C.textSec, marginTop: '3px' }}>Here's a live snapshot of your platform.</p>
      </motion.div>

      {loading ? <Spinner /> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px', marginBottom: '20px' }}>
            {metricCards.map((m, i) => {
              const Icon = m.icon
              return (
                <motion.div key={m.label}
                  initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ ...card, padding: '16px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '7px', background: m.bg, border: `1px solid ${m.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={13} color={m.color} />
                    </div>
                  </div>
                  <p style={{ fontSize: '22px', fontWeight: 300, color: '#fff', letterSpacing: '-0.5px', margin: 0 }}>{m.value ?? '—'}</p>
                  <p style={{ fontSize: '11px', color: C.textSec, marginTop: '3px' }}>{m.label}</p>
                </motion.div>
              )
            })}
          </div>

          {areaData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ ...card, padding: '18px' }}>
              <SectionLabel>User breakdown</SectionLabel>
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={areaData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.green} stopOpacity={0.2} />
                      <stop offset="100%" stopColor={C.green} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: C.textSec }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: C.textSec }} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="value" stroke={C.green} strokeWidth={1.5} fill="url(#grad1)" dot={false} name="Count" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}

// ─── Users Table ──────────────────────────────────────────────────────────────
function UsersTable({ users, onToggleActive, onDelete, onView, onVerify, canDelete, loading }) {
  const [search, setSearch] = useState('')
  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <Spinner />

  return (
    <div>
      <div style={{ position: 'relative', marginBottom: '14px', maxWidth: '300px' }}>
        <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: C.textSec }} />
        <input
          placeholder="Search by name or email…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px 12px 7px 30px', color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none' }}
        />
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {['Name', 'Email', 'Phone', 'Role', 'Status', 'Verified', 'Actions'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 400, color: C.textSec, whiteSpace: 'nowrap', letterSpacing: '0.04em', fontSize: '11px', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: C.textSec, fontSize: '13px' }}>No records found</td></tr>
            )}
            {filtered.map(u => (
              <tr key={u.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: '11px 10px', color: C.textPri, fontWeight: 400 }}>{u.name}</td>
                <td style={{ padding: '11px 10px', color: C.textSec }}>{u.email}</td>
                <td style={{ padding: '11px 10px', color: C.textSec }}>{u.phoneNumber || '—'}</td>
                <td style={{ padding: '11px 10px' }}><Badge color={u.role === 'ADMIN' || u.role === 'SUPERADMIN' ? 'amber' : 'blue'}>{u.role}</Badge></td>
                <td style={{ padding: '11px 10px' }}><Badge color={u.active ? 'green' : 'red'}>{u.active ? 'Active' : 'Inactive'}</Badge></td>
                <td style={{ padding: '11px 10px' }}><Badge color={u.verified ? 'green' : 'gray'}>{u.verified ? 'Yes' : 'No'}</Badge></td>
                <td style={{ padding: '11px 10px' }}>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    <Btn size="sm" onClick={() => onView(u)} icon={ChevronRight}>View</Btn>
                    <Btn size="sm" onClick={() => onToggleActive(u.id)} variant={u.active ? 'danger' : 'default'}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </Btn>
                    {!u.verified && <Btn size="sm" variant="primary" onClick={() => onVerify(u.id)}>Verify</Btn>}
                    {canDelete && <Btn size="sm" variant="danger" onClick={() => onDelete(u.id)}>Delete</Btn>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Audit Logs Table ─────────────────────────────────────────────────────────
function AuditLogsTable({ logs, loading }) {
  const [search, setSearch] = useState('')
  const filtered = logs.filter(l =>
    l.email?.toLowerCase().includes(search.toLowerCase()) ||
    l.action?.toLowerCase().includes(search.toLowerCase())
  )
  const actionColor = a => {
    if (a?.includes('DELETE'))     return 'red'
    if (a?.includes('CREATE'))     return 'green'
    if (a?.includes('LOGIN'))      return 'blue'
    if (a?.includes('DEACTIVATE')) return 'amber'
    return 'gray'
  }

  if (loading) return <Spinner />

  return (
    <div>
      <div style={{ position: 'relative', marginBottom: '14px', maxWidth: '300px' }}>
        <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: C.textSec }} />
        <input
          placeholder="Filter by email or action…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px 12px 7px 30px', color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none' }}
        />
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {['#', 'Email', 'Action', 'Details', 'IP', 'Time'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 400, color: C.textSec, whiteSpace: 'nowrap', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: C.textSec }}>No logs found</td></tr>
            )}
            {filtered.map(l => (
              <tr key={l.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: '11px 10px', color: C.textSec }}>{l.id}</td>
                <td style={{ padding: '11px 10px', color: C.textPri }}>{l.email || '—'}</td>
                <td style={{ padding: '11px 10px' }}><Badge color={actionColor(l.action)}>{l.action}</Badge></td>
                <td style={{ padding: '11px 10px', color: C.textSec, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.details || '—'}</td>
                <td style={{ padding: '11px 10px', color: C.textSec }}>{l.ipAddress || '—'}</td>
                <td style={{ padding: '11px 10px', color: C.textSec, whiteSpace: 'nowrap', fontSize: '11px' }}>
                  {l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── User Detail Modal ────────────────────────────────────────────────────────
function UserDetailModal({ user, open, onClose }) {
  if (!user) return null
  const rows = [
    ['Email',      user.email],
    ['Phone',      user.phoneNumber],
    ['Country',    user.country],
    ['State',      user.state],
    ['District',   user.district],
    ['Created',    user.createdAt   ? new Date(user.createdAt).toLocaleString()   : '—'],
    ['Last login', user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'],
  ]
  return (
    <Modal open={open} title="User details" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: C.blueBg, border: `1px solid ${C.blueBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: 500, color: C.blue, flexShrink: 0 }}>
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 500, fontSize: '14px', color: '#fff' }}>{user.name}</p>
          <div style={{ display: 'flex', gap: '5px', marginTop: '5px', flexWrap: 'wrap' }}>
            <Badge color={user.role === 'ADMIN' || user.role === 'SUPERADMIN' ? 'amber' : 'blue'}>{user.role}</Badge>
            <Badge color={user.active ? 'green' : 'red'}>{user.active ? 'Active' : 'Inactive'}</Badge>
            <Badge color={user.verified ? 'green' : 'gray'}>{user.verified ? 'Verified' : 'Unverified'}</Badge>
          </div>
        </div>
      </div>
      <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: '14px' }}>
        <table style={{ width: '100%', fontSize: '13px' }}>
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <td style={{ color: C.textSec, padding: '5px 0', width: '90px', fontSize: '12px' }}>{k}</td>
                <td style={{ padding: '5px 0', color: C.textPri }}>{v || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}

// ─── Create User Modal ────────────────────────────────────────────────────────
function CreateUserModal({ open, onClose, onCreated, roleOptions, prefix }) {
  const empty = { email: '', name: '', phoneNumber: '', country: '', state: '', district: '', role: roleOptions[0]?.value || '' }
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(false)
  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  async function submit() {
    if (!form.email || !form.name || !form.phoneNumber || !form.role) {
      toast.error('Please fill all required fields')
      return
    }
    setLoading(true)
    try {
      await api(`/${prefix}/users`, { method: 'POST', body: JSON.stringify(form) })
      toast.success('User created')
      onCreated()
      setForm(empty)
      onClose()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} title="Create user" onClose={onClose}>
      <DarkInput label="Full name *"    value={form.name}        onChange={set('name')}        placeholder="Jane Doe" />
      <DarkInput label="Email *"        value={form.email}       onChange={set('email')}       type="email" placeholder="jane@example.com" />
      <DarkInput label="Phone number *" value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="+91 00000 00000" />
      <DarkInput label="Country"        value={form.country}     onChange={set('country')}     placeholder="India" />
      <DarkInput label="State"          value={form.state}       onChange={set('state')}       placeholder="Rajasthan" />
      <DarkInput label="District"       value={form.district}    onChange={set('district')}    placeholder="Jaipur" />
      <DarkSelect label="Role *" value={form.role} onChange={set('role')} options={roleOptions} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '18px' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={loading} variant="primary" icon={Plus}>
          {loading ? 'Creating…' : 'Create user'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Users Management Page ────────────────────────────────────────────────────
function UsersPage({ role, segment }) {
  const isSuperAdmin = role === 'SUPERADMIN'
  const prefix       = isSuperAdmin ? 'superadmin' : 'admin'
  const endpoint     = segment === 'admins' ? `/${prefix}/admins` : `/${prefix}/users`

  const [users, setUsers]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [viewUser, setViewUser]     = useState(null)
  const [showCreate, setShowCreate] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    api(endpoint)
      .then(setUsers)
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false))
  }, [endpoint])

  useEffect(() => { load() }, [load])

  async function toggleActive(id) {
    try { await api(`${endpoint}/${id}/toggle-active`, { method: 'PATCH' }); toast.success('Status updated'); load() }
    catch (e) { toast.error(e.message) }
  }
  async function deleteUser(id) {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    try { await api(`${endpoint}/${id}`, { method: 'DELETE' }); toast.success('User deleted'); load() }
    catch (e) { toast.error(e.message) }
  }
  async function verifyUser(id) {
    try { await api(`${endpoint}/${id}/verify`, { method: 'PATCH' }); toast.success('User verified'); load() }
    catch (e) { toast.error(e.message) }
  }

  const roleOptions = segment === 'admins'
    ? [{ value: 'ADMIN', label: 'Admin' }]
    : [{ value: 'USER', label: 'User' }, ...(isSuperAdmin ? [{ value: 'ADMIN', label: 'Admin' }] : [])]

  return (
    <div>
        <Helmet>
      <title>{segment === 'admins' ? 'Admin Management' : 'User Management'} | OpsSafe</title>
      <meta name="description" content="Manage platform users, roles, verification status, and account activity." />
    </Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <p style={{ margin: 0, fontSize: '17px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>
            {segment === 'admins' ? 'Admin management' : 'User management'}
          </p>
          <p style={{ margin: '3px 0 0', fontSize: '12px', color: C.textSec }}>
            {users.length} {segment === 'admins' ? 'admin' : 'user'}{users.length !== 1 ? 's' : ''} total
          </p>
        </div>
        {isSuperAdmin && <Btn variant="primary" icon={Plus} onClick={() => setShowCreate(true)}>Create</Btn>}
      </div>
      <div style={{ ...card, padding: '18px' }}>
        <UsersTable users={users} loading={loading} onToggleActive={toggleActive} onDelete={deleteUser} onView={setViewUser} onVerify={verifyUser} canDelete={isSuperAdmin} />
      </div>
      <UserDetailModal user={viewUser} open={!!viewUser} onClose={() => setViewUser(null)} />
      <CreateUserModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={load} roleOptions={roleOptions} prefix={prefix} />
    </div>
  )
}

// ─── Audit Page ───────────────────────────────────────────────────────────────
function AuditPage({ role }) {
  const prefix = role === 'SUPERADMIN' ? 'superadmin' : 'admin'
  const [logs, setLogs]               = useState([])
  const [loading, setLoading]         = useState(true)
  const [emailFilter, setEmailFilter] = useState('')

  function load(email = '') {
    setLoading(true)
    const path = email ? `/${prefix}/audit-logs/${encodeURIComponent(email)}` : `/${prefix}/audit-logs`
    api(path).then(setLogs).catch(e => toast.error(e.message)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [prefix])

  return (
    <div>
       <Helmet>
      <title>Audit Logs | OpsSafe Admin</title>
      <meta name="description" content="Track all platform actions including logins, deletions, and role changes." />
    </Helmet>
      <div style={{ marginBottom: '20px' }}>
        <p style={{ margin: 0, fontSize: '17px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>Audit logs</p>
        <p style={{ margin: '3px 0 0', fontSize: '12px', color: C.textSec }}>Track all platform actions</p>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '300px' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: C.textSec }} />
          <input
            placeholder="Filter by email…" value={emailFilter}
            onChange={e => setEmailFilter(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load(emailFilter)}
            style={{ width: '100%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px 12px 7px 30px', color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none' }}
          />
        </div>
        <Btn onClick={() => load(emailFilter)}>Search</Btn>
        <Btn onClick={() => { setEmailFilter(''); load('') }}>Reset</Btn>
      </div>
      <div style={{ ...card, padding: '18px' }}>
        <AuditLogsTable logs={logs} loading={loading} />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── ALERTS PAGE ──────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Create Alert Rule Modal ──────────────────────────────────────────────────
function CreateRuleModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ workflowId: '', type: 'RUN_FAILED', throttleMinutes: 5 })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.workflowId.trim()) { toast.error('Workflow ID is required'); return }
    setSaving(true)
    try {
      await alertApi('/v1/alert-rules', {
        method: 'POST',
        body: JSON.stringify({ ...form, throttleMinutes: Number(form.throttleMinutes) }),
      })
      toast.success('Alert rule created')
      onCreated()
      onClose()
      setForm({ workflowId: '', type: 'RUN_FAILED', throttleMinutes: 5 })
    } catch (e) {
      toast.error(e.message || 'Failed to create rule')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} title="New Alert Rule" onClose={onClose}>
      <DarkInput label="Workflow ID (UUID)" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
        value={form.workflowId} onChange={v => setForm(p => ({ ...p, workflowId: v }))} />
      <DarkSelect label="Alert Type" value={form.type} onChange={v => setForm(p => ({ ...p, type: v }))}
        options={[
          { value: 'RUN_FAILED',   label: 'Run Failed'   },
          { value: 'SLA_BREACHED', label: 'SLA Breached' },
          { value: 'RUN_TIMEOUT',  label: 'Run Timeout'  },
        ]}
      />
      <DarkInput label="Throttle (minutes)" type="number"
        value={form.throttleMinutes} onChange={v => setForm(p => ({ ...p, throttleMinutes: v }))} />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? Loader2 : Plus}>
          {saving ? 'Creating…' : 'Create Rule'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Create Channel Modal ─────────────────────────────────────────────────────
function CreateChannelModal({ open, onClose, onCreated }) {
  const [type, setType]       = useState('EMAIL')
  const [email, setEmail]     = useState('')
  const [webhook, setWebhook] = useState('')
  const [saving, setSaving]   = useState(false)

  const submit = async () => {
    if (type === 'EMAIL' && !email)   { toast.error('Email is required'); return }
    if (type === 'SLACK' && !webhook) { toast.error('Webhook URL is required'); return }
    const config = type === 'EMAIL' ? { email } : { webhookUrl: webhook }
    setSaving(true)
    try {
      await alertApi('/v1/channels', { method: 'POST', body: JSON.stringify({ type, config }) })
      toast.success('Channel added')
      onCreated()
      onClose()
      setEmail(''); setWebhook('')
    } catch (e) {
      toast.error(e.message || 'Failed to add channel')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} title="Add Notification Channel" onClose={onClose}>
      <DarkSelect label="Channel Type" value={type} onChange={setType}
        options={[{ value: 'EMAIL', label: 'Email' }, { value: 'SLACK', label: 'Slack Webhook' }]}
      />
      {type === 'EMAIL'
        ? <DarkInput label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
        : <DarkInput label="Slack Webhook URL" placeholder="https://hooks.slack.com/…" value={webhook} onChange={setWebhook} />
      }
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '6px' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? Loader2 : Plus}>
          {saving ? 'Saving…' : 'Add Channel'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Inline sub-section header ────────────────────────────────────────────────
function PanelHeader({ icon: Icon, title, count, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '12px', borderBottom: `1px solid ${C.border}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon size={13} color={C.green} />
        <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>{title}</span>
        {count != null && (
          <span style={{ fontSize: '10px', color: C.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: '99px', padding: '1px 7px' }}>{count}</span>
        )}
      </div>
      {action}
    </div>
  )
}

// ─── Alert Rules Panel ────────────────────────────────────────────────────────
function AlertRulesPanel() {
  const [rules, setRules]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await alertApi('/v1/alert-rules')
      setRules(Array.isArray(data) ? data : data?.content ?? [])
    } catch { toast.error('Failed to load alert rules') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const deleteRule = async (id) => {
    try {
      await alertApi(`/v1/alert-rules/${id}`, { method: 'DELETE' })
      toast.success('Rule deleted')
      setRules(p => p.filter(r => r.id !== id))
    } catch { toast.error('Failed to delete rule') }
  }

  return (
    <>
      <div style={{ ...card, padding: '18px' }}>
        <PanelHeader
          icon={Zap} title="Alert Rules" count={rules.length}
          action={
            <Btn size="sm" variant="primary" icon={Plus} onClick={() => setShowModal(true)}>New Rule</Btn>
          }
        />
        {loading ? <Spinner /> : rules.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>
            No alert rules yet.
          </div>
        ) : (
          rules.map((rule, i) => {
            const meta = TYPE_META[rule.type] || {}
            const Icon = meta.icon || Bell
            return (
              <motion.div key={rule.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < rules.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${meta.color}15`, border: `1px solid ${meta.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={12} color={meta.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 400, color: C.textPri }}>{meta.label || rule.type}</div>
                    <div style={{ fontSize: '10px', color: C.textSec, marginTop: '1px', fontFamily: 'monospace' }}>
                      {rule.workflowId?.slice(0, 8)}… · throttle {rule.throttleMinutes}m
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Badge color={rule.enabled ? 'green' : 'gray'}>{rule.enabled ? 'Active' : 'Off'}</Badge>
                  <button onClick={() => deleteRule(rule.id)} title="Delete" style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.red, display: 'flex', padding: '4px' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
      <CreateRuleModal open={showModal} onClose={() => setShowModal(false)} onCreated={load} />
    </>
  )
}

// ─── Channels Panel ───────────────────────────────────────────────────────────
function ChannelsPanel() {
  const [channels, setChannels]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await alertApi('/v1/channels')
      setChannels(Array.isArray(data) ? data : data?.content ?? [])
    } catch { toast.error('Failed to load channels') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const deleteChannel = async (id) => {
    try {
      await alertApi(`/v1/channels/${id}`, { method: 'DELETE' })
      toast.success('Channel removed')
      setChannels(p => p.filter(c => c.id !== id))
    } catch { toast.error('Failed to remove channel') }
  }

  return (
    <>
      <div style={{ ...card, padding: '18px' }}>
        <PanelHeader
          icon={Bell} title="Notification Channels" count={channels.length}
          action={
            <Btn size="sm" variant="primary" icon={Plus} onClick={() => setShowModal(true)}>Add Channel</Btn>
          }
        />
        {loading ? <Spinner /> : channels.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>
            No channels configured.
          </div>
        ) : (
          channels.map((ch, i) => {
            const isEmail = ch.type === 'EMAIL'
            const Icon    = isEmail ? Mail : Hash
            const detail  = isEmail ? ch.config?.email : ch.config?.webhookUrl
            return (
              <motion.div key={ch.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < channels.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: C.greenBg, border: `1px solid ${C.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={12} color={C.green} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 400, color: C.textPri }}>{ch.type}</div>
                    <div style={{ fontSize: '10px', color: C.textSec, marginTop: '1px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {detail || '—'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Badge color={ch.enabled ? 'green' : 'gray'}>{ch.enabled ? 'Active' : 'Off'}</Badge>
                  <button onClick={() => deleteChannel(ch.id)} title="Remove" style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.red, display: 'flex', padding: '4px' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
      <CreateChannelModal open={showModal} onClose={() => setShowModal(false)} onCreated={load} />
    </>
  )
}

// ─── Alert Events Panel ───────────────────────────────────────────────────────
function AlertEventsPanel() {
  const [events, setEvents]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [page, setPage]               = useState(0)
  const [totalPages, setTotalPages]   = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, size: 10 })
      if (statusFilter) params.set('status', statusFilter)
      const data = await alertApi(`/v1/alerts?${params.toString()}`)
      setEvents(data?.content ?? (Array.isArray(data) ? data : []))
      setTotalPages(data?.totalPages ?? 1)
    } catch { toast.error('Failed to load alerts') }
    finally { setLoading(false) }
  }, [page, statusFilter])

  useEffect(() => { load() }, [load])

  return (
    <div style={{ ...card, padding: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '12px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BellRing size={13} color={C.green} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>Alert History</span>
        </div>
        {/* Status filter tabs */}
        <div style={{ display: 'flex', gap: '5px' }}>
          {['', 'SENT', 'FAILED', 'PENDING'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(0) }} style={{
              fontSize: '10px', padding: '3px 9px', borderRadius: '99px', cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif", border: 'none',
              borderWidth: '1px', borderStyle: 'solid',
              borderColor: statusFilter === s ? C.greenBdr : C.border,
              background: statusFilter === s ? C.greenBg : 'transparent',
              color: statusFilter === s ? C.green : C.textSec,
            }}>{s || 'All'}</button>
          ))}
        </div>
      </div>

      {loading ? <Spinner /> : events.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', color: C.textSec, fontSize: '12px' }}>
          <BellOff size={20} color={C.border} style={{ marginBottom: '8px', display: 'block', margin: '0 auto 8px' }} />
          No alerts found.
        </div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {['Type', 'Status', 'Message', 'Workflow', 'Run', 'Attempts', 'Time'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '7px 10px', fontWeight: 400, color: C.textSec, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((ev, i) => {
                  const sm   = STATUS_META[ev.status] || STATUS_META.PENDING
                  const tm   = TYPE_META[ev.type] || {}
                  const SI   = sm.icon
                  const TI   = tm.icon || Bell
                  return (
                    <motion.tr key={ev.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      style={{ borderBottom: `1px solid rgba(255,255,255,0.04)` }}
                    >
                      {/* Type */}
                      <td style={{ padding: '10px 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <TI size={11} color={tm.color || C.textSec} />
                          <span style={{ color: tm.color || C.textPri, fontSize: '12px' }}>{tm.label || ev.type}</span>
                        </div>
                      </td>
                      {/* Status */}
                      <td style={{ padding: '10px 10px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: sm.bg, border: `1px solid ${sm.bdr}`, color: sm.color }}>
                          <SI size={10} /> {ev.status}
                        </span>
                      </td>
                      {/* Message */}
                      <td style={{ padding: '10px 10px', color: C.textSec, maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.message}</td>
                      {/* Workflow */}
                      <td style={{ padding: '10px 10px', color: C.textSec, fontFamily: 'monospace', fontSize: '11px' }}>
                        {ev.workflowId?.slice(0, 8)}…
                      </td>
                      {/* Run */}
                      <td style={{ padding: '10px 10px', color: C.textSec, fontFamily: 'monospace', fontSize: '11px' }}>
                        {ev.runId ? `${ev.runId.slice(0, 8)}…` : '—'}
                      </td>
                      {/* Attempts */}
                      <td style={{ padding: '10px 10px', color: ev.attemptCount > 1 ? C.amber : C.textSec, textAlign: 'center' }}>
                        {ev.attemptCount}
                      </td>
                      {/* Time */}
                      <td style={{ padding: '10px 10px', color: C.textSec, fontSize: '11px', whiteSpace: 'nowrap' }}>
                        {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : '—'}
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', marginTop: '12px', paddingTop: '10px', borderTop: `1px solid ${C.border}` }}>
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
        </>
      )}
    </div>
  )
}

// ─── Alerts Page (assembled) ──────────────────────────────────────────────────
function AlertsPage() {
  return (
    <div>
        <Helmet>
      <title>Alerts & Notifications | OpsSafe Admin</title>
      <meta name="description" content="Manage alert rules, notification channels, and review alert history." />
    </Helmet>
      <div style={{ marginBottom: '20px' }}>
        <p style={{ margin: 0, fontSize: '17px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>
          Alerts &amp; Notifications
        </p>
        <p style={{ margin: '3px 0 0', fontSize: '12px', color: C.textSec }}>
          Manage alert rules, notification channels, and review alert history.
        </p>
      </div>

      {/* Rules + Channels side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
        <AlertRulesPanel />
        <ChannelsPanel />
      </div>

      {/* Full-width events table */}
      <AlertEventsPanel />
    </div>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_SUPERADMIN = [
  { id: 'overview', label: 'Overview',   icon: LayoutDashboard },
  { id: 'observability',  label: 'Observability',  icon: Activity},
  { id: 'admins',   label: 'Admins',     icon: ShieldCheck     },
  { id: 'users',    label: 'Users',      icon: Users           },
  { id: 'audit',    label: 'Audit logs', icon: ClipboardList   },
  { id: 'alerts',   label: 'Alerts',     icon: Bell            },
    { id: 'violations', label: 'Violations', icon: ShieldAlert },
    { id: 'rules', label: 'Rules', icon: Zap },
    { id: 'n8n', label: 'n8n Integration', icon: PlugZap },
    // In AdminPanel.jsx, add to NAV_SUPERADMIN and NAV_ADMIN arrays:
{ id: 'billing', label: 'Billing', icon: CreditCard },
{ id: 'organizations',  label: 'Organizations',  icon: Building2       }, 

]
const NAV_ADMIN = [
  { id: 'overview', label: 'Overview',   icon: LayoutDashboard },
  { id: 'observability',  label: 'Observability',  icon: Activity},
  { id: 'users',    label: 'Users',      icon: Users           },
  { id: 'audit',    label: 'Audit logs', icon: ClipboardList   },
  { id: 'alerts',   label: 'Alerts',     icon: Bell            },
  { id: 'violations', label: 'Violations', icon: ShieldAlert },
    { id: 'rules', label: 'Rules', icon: Zap },
    { id: 'n8n', label: 'n8n Integration', icon: PlugZap },
    // In AdminPanel.jsx, add to NAV_SUPERADMIN and NAV_ADMIN arrays:
{ id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'organizations',  label: 'Organizations',  icon: Building2       },
]

function Sidebar({ role, active, setActive, pendingAlerts }) {
  const nav = role === 'SUPERADMIN' ? NAV_SUPERADMIN : NAV_ADMIN
  return (
    <div style={{ width: '200px', minHeight: '100vh', flexShrink: 0, background: 'rgba(255,255,255,0.015)', borderRight: `1px solid ${C.border}` }}>
      {/* Brand */}
      <div style={{ padding: '18px 16px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <div style={{ width: '26px', height: '26px', background: C.green, borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <span style={{ fontSize: '13px', fontWeight: 500, color: '#fff' }}>OpsSafe</span>
        </div>
        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '99px', background: role === 'SUPERADMIN' ? C.redBg : C.amberBg, border: `1px solid ${role === 'SUPERADMIN' ? C.redBdr : C.amberBdr}`, color: role === 'SUPERADMIN' ? C.red : C.amber }}>
          {role}
        </span>
      </div>

      {/* Nav */}
      <nav style={{ paddingTop: '8px' }}>
        {nav.map(item => {
          const Icon     = item.icon
          const isActive = active === item.id
          const isAlerts = item.id === 'alerts'
          return (
            <button key={item.id} onClick={() => setActive(item.id)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', textAlign: 'left', padding: '9px 16px',
                background: isActive ? 'rgba(255,255,255,0.04)' : 'none',
                border: 'none',
                borderLeft: isActive ? `2px solid ${C.green}` : '2px solid transparent',
                cursor: 'pointer', fontSize: '13px', fontFamily: "'DM Sans', sans-serif",
                color: isActive ? '#fff' : C.textSec,
                fontWeight: isActive ? 400 : 300,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Icon size={13} color={isActive ? C.green : C.textSec} />
                {item.label}
              </span>
              {/* Pending badge on Alerts nav item */}
              {isAlerts && pendingAlerts > 0 && (
                <span style={{
                  fontSize: '9px', fontWeight: 600, lineHeight: 1,
                  padding: '2px 5px', borderRadius: '99px',
                  background: C.red, color: '#fff',
                  border: '1px solid #0a0a0a',
                }}>
                  {pendingAlerts > 99 ? '99+' : pendingAlerts}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

// ─── Main AdminPanel ──────────────────────────────────────────────────────────
export default function AdminPanel() {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const [activeTab, setActiveTab]     = useState('overview')
  const [pendingAlerts, setPendingAlerts] = useState(0)

  const role = user?.role

  // Fetch pending alert count for sidebar badge
  useEffect(() => {
    alertApi('/v1/alerts?status=PENDING&size=1')
      .then(data => setPendingAlerts(data?.totalElements ?? 0))
      .catch(() => {})
  }, [activeTab]) // re-check when switching tabs

  function handleLogout() {
    logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  function renderContent() {
    if (activeTab === 'overview') return <OverviewPage role={role} userName={user?.name} />
      if (activeTab === 'observability') return <WorkflowObservabilityPanel title="Observability" /> 
    if (activeTab === 'admins')   return <UsersPage role={role} segment="admins" />
    if (activeTab === 'users')    return <UsersPage role={role} segment="users" />
    if (activeTab === 'audit')    return <AuditPage role={role} />
    if (activeTab === 'alerts')   return <AlertsPage />
      if (activeTab === 'violations') return <ViolationsPage />
      if (activeTab === 'rules') return <RulesPage />
      if (activeTab === 'n8n') return <N8nIntegrationPage />
      if (activeTab === 'billing') return <BillingPage />
      if (activeTab === 'organizations')  return <OrganizationPage /> 

    return null
  }

  return (
    <>

 <Helmet>
        <title>Admin Panel | OpsSafe</title>
        <meta 
          name="description" 
          content="Administer users, roles, and system settings in OpsSafe with full control and visibility." 
        />
      </Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0a0a0a; }
        @keyframes spin  { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }
        input::placeholder, textarea::placeholder { color: #374151; }
        input:focus, select:focus { border-color: rgba(34,197,94,0.4) !important; }
        select option { background: #111; color: #e5e7eb; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
      `}</style>

      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ display: 'flex', minHeight: '100vh', background: C.bg, fontFamily: "'DM Sans', sans-serif", position: 'relative', zIndex: 1 }}>

        <Sidebar role={role} active={activeTab} setActive={setActiveTab} pendingAlerts={pendingAlerts} />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

          {/* Top navbar */}
          <div style={{ height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', gap: '12px', background: 'rgba(10,10,10,0.9)', borderBottom: `1px solid ${C.border}`, backdropFilter: 'blur(12px)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button onClick={() => navigate('/workflows')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 11px', borderRadius: '7px', fontSize: '12px', fontWeight: 400, color: '#d1d5db', background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border2}`, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                <LayoutGrid size={12} /> My Workflows
              </button>
              <button onClick={() => navigate('/workflows', { state: { openCreate: true } })} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 11px', borderRadius: '7px', fontSize: '12px', fontWeight: 400, color: C.green, background: C.greenBg, border: `1px solid ${C.greenBdr}`, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                <Plus size={12} /> Create Workflow
              </button>
              <button onClick={() => setActiveTab('alerts')} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 11px', borderRadius: '7px', fontSize: '12px', fontWeight: 400, color: activeTab === 'alerts' ? C.green : '#d1d5db', background: activeTab === 'alerts' ? C.greenBg : 'rgba(255,255,255,0.05)', border: `1px solid ${activeTab === 'alerts' ? C.greenBdr : C.border2}`, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", position: 'relative' }}>
                <BellRing size={12} /> Alerts
                {pendingAlerts > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: C.red, color: '#fff', fontSize: '9px', fontWeight: 600, padding: '2px 5px', borderRadius: '99px', border: '1px solid #0a0a0a' }}>
                    {pendingAlerts > 99 ? '99+' : pendingAlerts}
                  </span>
                )}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '26px', height: '26px', background: 'rgba(255,255,255,0.06)', border: `1px solid ${C.border}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={11} color={C.textSec} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: 300, color: C.textPri }}>{user?.name}</span>
                <span style={{ fontSize: '10px', color: C.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: '99px', padding: '2px 8px' }}>{user?.email}</span>
              </div>
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '8px', color: C.textSec, fontSize: '12px', padding: '5px 10px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                <LogOut size={11} /> Sign out
              </button>
            </div>
          </div>

          {/* Page content */}
          <main style={{ flex: 1, padding: '28px 28px', overflowY: 'auto' }}>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </>
  )
}