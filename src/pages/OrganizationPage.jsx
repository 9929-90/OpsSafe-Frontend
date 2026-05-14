import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2, Plus, Users, Trash2, Crown, ShieldCheck,
  User, Mail, X, ChevronRight, Copy, Check, LogIn,
  Settings, UserPlus, AlertCircle, Loader2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { orgAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Helmet } from 'react-helmet'


// ─── Design tokens (matches your existing palette) ────────────────────────────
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

const ROLE_META = {
  OWNER:  { color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr,  icon: Crown      },
  ADMIN:  { color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr,   icon: ShieldCheck },
  MEMBER: { color: C.textSec,bg: 'rgba(255,255,255,0.05)', bdr: C.border2, icon: User },
}

// ─── Atoms ────────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const m = ROLE_META[role] || ROLE_META.MEMBER
  const Icon = m.icon
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      fontSize: '10px', padding: '2px 9px', borderRadius: '99px',
      background: m.bg, border: `1px solid ${m.bdr}`, color: m.color,
    }}>
      <Icon size={9} /> {role}
    </span>
  )
}

function Btn({ children, onClick, variant = 'default', size = 'md', disabled, icon: Icon, style: sx = {} }) {
  const sm = size === 'sm'
  return (
    <button
      onClick={onClick} disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: sm ? '4px 10px' : '7px 14px',
        fontSize: sm ? '11px' : '13px', fontWeight: 400,
        border: `1px solid ${variant === 'danger' ? C.redBdr : variant === 'primary' ? C.greenBdr : C.border2}`,
        borderRadius: '8px', cursor: disabled ? 'not-allowed' : 'pointer',
        background: variant === 'danger' ? C.redBg : variant === 'primary' ? C.greenBg : C.bgCard2,
        color: variant === 'danger' ? C.red : variant === 'primary' ? C.green : C.textPri,
        opacity: disabled ? 0.45 : 1, fontFamily: "'DM Sans', sans-serif",
        transition: 'opacity 0.15s', ...sx,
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
      {label && <label style={{ display: 'block', fontSize: '11px', color: C.textSec, marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>}
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', boxSizing: 'border-box',
          background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border2}`,
          borderRadius: '8px', padding: '8px 12px',
          color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none',
        }}
      />
    </div>
  )
}

function DarkSelect({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: '12px' }}>
      {label && <label style={{ display: 'block', fontSize: '11px', color: C.textSec, marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border2}`,
          borderRadius: '8px', padding: '8px 12px',
          color: C.textPri, fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none',
        }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Modal({ open, title, onClose, children, width = '440px' }) {
  if (!open) return null
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18 }}
        style={{ background: '#111', border: `1px solid ${C.border2}`, borderRadius: '14px', padding: '22px', width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <p style={{ fontSize: '14px', fontWeight: 500, color: '#fff', margin: 0 }}>{title}</p>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.textSec }}>
            <X size={15} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2.5rem', color: C.textSec, fontSize: '12px', gap: '8px' }}>
      <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Loading…
    </div>
  )
}

function Empty({ icon: Icon, text }) {
  return (
    <div style={{ padding: '36px', textAlign: 'center' }}>
      <Icon size={22} color={C.textHint} style={{ margin: '0 auto 10px', display: 'block' }} />
      <p style={{ margin: 0, fontSize: '12px', color: C.textSec }}>{text}</p>
    </div>
  )
}

// ─── Create Org Modal ─────────────────────────────────────────────────────────
function CreateOrgModal({ open, onClose, onCreated }) {
  const [name, setName]     = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!name.trim()) { toast.error('Organization name is required'); return }
    setSaving(true)
    try {
      await orgAPI.create({ name })
      toast.success('Organization created')
      onCreated()
      onClose()
      setName('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create organization')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} title="New Organization" onClose={onClose}>
      <DarkInput label="Organization Name" value={name} onChange={setName} placeholder="Acme Corp" />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? Loader2 : Plus}>
          {saving ? 'Creating…' : 'Create'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Invite Modal ─────────────────────────────────────────────────────────────
function InviteModal({ open, onClose, orgId }) {
  const [email, setEmail]   = useState('')
  const [role, setRole]     = useState('MEMBER')
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!email.trim()) { toast.error('Email is required'); return }
    setSaving(true)
    try {
      await orgAPI.invite(orgId, { email, role })
      toast.success(`Invite sent to ${email}`)
      onClose()
      setEmail('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to send invite')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} title="Invite Member" onClose={onClose}>
      <DarkInput label="Email Address" type="email" value={email} onChange={setEmail} placeholder="colleague@company.com" />
      <DarkSelect label="Role" value={role} onChange={setRole}
        options={[
          { value: 'MEMBER', label: 'Member — read access' },
          { value: 'ADMIN',  label: 'Admin — manage workflows & rules' },
        ]}
      />
      <p style={{ fontSize: '11px', color: C.textSec, marginBottom: '16px', lineHeight: 1.5 }}>
        They'll receive an invite link valid for 7 days.
      </p>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? Loader2 : Mail}>
          {saving ? 'Sending…' : 'Send Invite'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Join by Token Modal ──────────────────────────────────────────────────────
function JoinModal({ open, onClose }) {
  const [orgId, setOrgId]   = useState('')
  const [token, setToken]   = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!orgId.trim() || !token.trim()) { toast.error('Org ID and token are required'); return }
    setSaving(true)
    try {
      await orgAPI.join(orgId, token)
      toast.success('Joined organization!')
      onClose()
      setOrgId(''); setToken('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Invalid or expired invite')
    } finally { setSaving(false) }
  }

  return (
    <Modal open={open} title="Join Organization" onClose={onClose}>
      <DarkInput label="Organization ID" value={orgId} onChange={setOrgId} placeholder="123" />
      <DarkInput label="Invite Token" value={token} onChange={setToken} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} disabled={saving} variant="primary" icon={saving ? Loader2 : LogIn}>
          {saving ? 'Joining…' : 'Join'}
        </Btn>
      </div>
    </Modal>
  )
}

// ─── Org Members Panel ────────────────────────────────────────────────────────
function OrgMembersPanel({ org, currentUserId, onMemberChange }) {
  const [members, setMembers]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showInvite, setShowInvite] = useState(false)

  const isOwner = org.ownerId === currentUserId

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await orgAPI.listMembers(org.id)
      setMembers(data?.data ?? data ?? [])
    } catch { toast.error('Failed to load members') }
    finally { setLoading(false) }
  }, [org.id])

  useEffect(() => { load() }, [load])

  const remove = async (userId, name) => {
    if (!window.confirm(`Remove ${name} from this organization?`)) return
    try {
      await orgAPI.removeMember(org.id, userId)
      toast.success('Member removed')
      load()
      onMemberChange?.()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to remove member') }
  }

  const changeRole = async (userId, role) => {
    try {
      await orgAPI.updateMemberRole(org.id, userId, role)
      toast.success('Role updated')
      load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to update role') }
  }

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <Users size={12} color={C.green} />
          <span style={{ fontSize: '12px', color: C.textPri }}>Members</span>
          <span style={{ fontSize: '10px', color: C.textSec, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.border}`, borderRadius: '99px', padding: '1px 7px' }}>
            {members.length}
          </span>
        </div>
        {isOwner && (
          <Btn size="sm" variant="primary" icon={UserPlus} onClick={() => setShowInvite(true)}>
            Invite
          </Btn>
        )}
      </div>

      {loading ? <Spinner /> : members.length === 0 ? (
        <Empty icon={Users} text="No members yet" />
      ) : (
        <div>
          {members.map((m, i) => {
            const isMe = m.userId === currentUserId
            return (
              <motion.div key={m.userId}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '9px 0',
                  borderBottom: i < members.length - 1 ? `1px solid rgba(255,255,255,0.04)` : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: C.blueBg, border: `1px solid ${C.blueBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: C.blue, flexShrink: 0 }}>
                    {(m.name || m.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: C.textPri, fontWeight: 400 }}>
                      {m.name || m.email} {isMe && <span style={{ fontSize: '9px', color: C.textSec }}>(you)</span>}
                    </div>
                    <div style={{ fontSize: '10px', color: C.textSec, marginTop: '1px' }}>{m.email}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {isOwner && m.role !== 'OWNER' ? (
                    <select
                      value={m.role}
                      onChange={e => changeRole(m.userId, e.target.value)}
                      style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '6px', padding: '2px 8px', color: C.textPri, fontSize: '10px', fontFamily: "'DM Sans', sans-serif", outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  ) : (
                    <RoleBadge role={m.role} />
                  )}
                  {isOwner && m.role !== 'OWNER' && (
                    <button onClick={() => remove(m.userId, m.name || m.email)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.red, display: 'flex', padding: '3px' }}>
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} orgId={org.id} />
    </>
  )
}

// ─── Org Card ─────────────────────────────────────────────────────────────────
function OrgCard({ org, currentUserId, onDeleted, index }) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied]     = useState(false)

  const isOwner = org.ownerId === currentUserId

  const copyId = () => {
    navigator.clipboard.writeText(String(org.id))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const deleteOrg = async () => {
    if (!window.confirm(`Delete "${org.name}"? This cannot be undone.`)) return
    try {
      await orgAPI.delete(org.id)
      toast.success('Organization deleted')
      onDeleted()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to delete') }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      style={{ ...card, overflow: 'hidden' }}
    >
      {/* Header row */}
      <div style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: C.greenBg, border: `1px solid ${C.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Building2 size={15} color={C.green} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ fontSize: '13px', fontWeight: 400, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{org.name}</span>
              {isOwner && <RoleBadge role="OWNER" />}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '3px' }}>
              <span style={{ fontSize: '10px', color: C.textSec, fontFamily: 'monospace' }}>/{org.slug}</span>
              <button onClick={copyId} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? C.green : C.textHint, display: 'flex', padding: '1px' }}>
                {copied ? <Check size={10} /> : <Copy size={10} />}
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <div style={{ fontSize: '11px', color: C.textSec, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Users size={10} /> {org.memberCount}
          </div>
          <button
            onClick={() => setExpanded(p => !p)}
            style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: '6px', cursor: 'pointer', color: C.textSec, display: 'flex', padding: '4px 6px', transition: 'all 0.15s' }}
          >
            <Settings size={11} />
          </button>
          {isOwner && (
            <button onClick={deleteOrg} style={{ background: 'none', border: `1px solid ${C.redBdr}`, borderRadius: '6px', cursor: 'pointer', color: C.red, display: 'flex', padding: '4px 6px' }}>
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </div>

      {/* Expandable members section */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden', borderTop: `1px solid ${C.border}` }}
          >
            <div style={{ padding: '16px 18px' }}>
              <OrgMembersPanel org={org} currentUserId={currentUserId} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Main OrganizationPage ────────────────────────────────────────────────────
export default function OrganizationPage() {
  const { user } = useAuth()
  const [orgs, setOrgs]             = useState([])
  const [loading, setLoading]       = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin]     = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await orgAPI.list()
      setOrgs(data?.data ?? data ?? [])
    } catch { toast.error('Failed to load organizations') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>

      <div>

<Helmet>
  <title>Organizations | OpsSafe</title>
  <meta name="description" content="Manage your OpsSafe organizations, invite team members, assign roles, and control resource ownership across your teams." />
</Helmet>

        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <p style={{ margin: 0, fontSize: '17px', fontWeight: 300, color: '#fff', letterSpacing: '-0.2px' }}>
              Organizations
            </p>
            <p style={{ margin: '3px 0 0', fontSize: '12px', color: C.textSec }}>
              Manage teams, members, and resource ownership.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Btn icon={LogIn} onClick={() => setShowJoin(true)}>Join via invite</Btn>
            <Btn icon={Plus} variant="primary" onClick={() => setShowCreate(true)}>New Organization</Btn>
          </div>
        </div>

        {/* Org list */}
        {loading ? <Spinner /> : orgs.length === 0 ? (
          <div style={{ ...card, padding: '48px', textAlign: 'center' }}>
            <Building2 size={28} color={C.textHint} style={{ margin: '0 auto 12px', display: 'block' }} />
            <p style={{ margin: '0 0 6px', fontSize: '14px', color: C.textPri, fontWeight: 300 }}>No organizations yet</p>
            <p style={{ margin: '0 0 18px', fontSize: '12px', color: C.textSec }}>Create one or join via an invite link.</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <Btn icon={LogIn} onClick={() => setShowJoin(true)}>Join via invite</Btn>
              <Btn icon={Plus} variant="primary" onClick={() => setShowCreate(true)}>Create Organization</Btn>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {orgs.map((org, i) => (
              <OrgCard
                key={org.id}
                org={org}
                currentUserId={user?.id}
                onDeleted={load}
                index={i}
              />
            ))}
          </div>
        )}
      </div>

      <CreateOrgModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={load} />
      <JoinModal open={showJoin} onClose={() => setShowJoin(false)} />
    </>
  )
}