import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home, LayoutGrid, BellRing, ShieldAlert, Zap,
  PlugZap, CreditCard, Building2, Plus, User, LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { alertEventAPI, violationAPI } from '../services/api'

// ─── Design tokens (matches existing palette) ─────────────────────────────────
const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  red:      '#ef4444',
  bg:       '#080808',
  sidebar:  '#0d0d0d',
  divider:  'rgba(255,255,255,0.05)',
  card:     'rgba(255,255,255,0.025)',
  cardBdr:  'rgba(255,255,255,0.07)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  font:     "'DM Sans', sans-serif",
}

const NAV = [
  { path: '/dashboard',        label: 'Overview',       icon: Home       },
  { path: '/workflows',        label: 'Workflows',      icon: LayoutGrid },
  { path: '/alerts',           label: 'Alerts',         icon: BellRing   },
  { path: '/violations',       label: 'Violations',     icon: ShieldAlert },
  { path: '/rules',            label: 'Rules',          icon: Zap        },
  { path: '/integrations/n8n', label: 'n8n',            icon: PlugZap    },
  { path: '/billing',          label: 'Billing',        icon: CreditCard },
  { path: '/organizations',    label: 'Organizations',  icon: Building2  },
]

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ pendingAlerts, totalViolations }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <aside style={{
      width: '220px',
      minHeight: '100vh',
      flexShrink: 0,
      background: G.sidebar,
      borderRight: `1px solid ${G.divider}`,
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
    }}>
      {/* Brand */}
      <div style={{ padding: '20px 18px 16px', borderBottom: `1px solid ${G.divider}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '28px', height: '28px',
            background: G.green, borderRadius: '7px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 500, color: '#fff', letterSpacing: '-0.2px' }}>OpsSafe</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '1px' }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: G.green, animation: 'pulse 2s infinite', display: 'inline-block' }} />
              <span style={{ fontSize: '10px', color: G.green }}>Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px' }}>
        {NAV.map(item => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          const badge =
            item.path === '/alerts'     && pendingAlerts   > 0 ? pendingAlerts   :
            item.path === '/violations' && totalViolations > 0 ? totalViolations :
            null

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '8px 10px', borderRadius: '8px', marginBottom: '2px',
                background: isActive ? G.greenDim : 'transparent',
                border: isActive ? `1px solid ${G.greenBdr}` : '1px solid transparent',
                cursor: 'pointer', fontFamily: G.font,
                color: isActive ? G.green : G.textSec,
                fontSize: '13px', fontWeight: isActive ? 400 : 300,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <Icon size={13} />
                {item.label}
              </span>
              {badge != null && (
                <span style={{
                  fontSize: '9px', fontWeight: 600,
                  padding: '2px 5px', borderRadius: '99px',
                  background: G.red, color: '#fff',
                }}>
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* New Workflow shortcut */}
      <div style={{ padding: '12px 10px', borderTop: `1px solid ${G.divider}` }}>
        <button
          onClick={() => navigate('/workflows', { state: { openCreate: true } })}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            width: '100%', padding: '8px 12px', borderRadius: '8px',
            background: G.greenDim, border: `1px solid ${G.greenBdr}`,
            color: G.green, fontSize: '12px', cursor: 'pointer', fontFamily: G.font,
          }}
        >
          <Plus size={12} /> New Workflow
        </button>
      </div>
    </aside>
  )
}

// ─── App Layout ───────────────────────────────────────────────────────────────
export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [pendingAlerts,   setPendingAlerts]   = useState(0)
  const [totalViolations, setTotalViolations] = useState(0)

  useEffect(() => {
    alertEventAPI.list({ status: 'PENDING', size: 1 })
      .then(({ data }) => {
        const p = data?.data ?? data
        setPendingAlerts(p?.totalElements ?? 0)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    violationAPI.summary()
      .then(({ data }) => {
        const p = data?.data ?? data
        setTotalViolations(Object.values(p ?? {}).reduce((s, n) => s + (Number(n) || 0), 0))
      })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,200;0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${G.bg}; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 99px; }
        button { cursor: pointer; }
      `}</style>

      <div style={{
        display: 'flex', minHeight: '100vh',
        background: G.bg, fontFamily: G.font,
        color: G.textPri, fontWeight: 300,
      }}>
        {/* Sidebar */}
        <Sidebar pendingAlerts={pendingAlerts} totalViolations={totalViolations} />

        {/* Main area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

          {/* Top bar */}
          <header style={{
            height: '52px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 28px',
            borderBottom: `1px solid ${G.divider}`,
            background: 'rgba(8,8,8,0.9)',
            backdropFilter: 'blur(10px)',
            position: 'sticky', top: 0, zIndex: 10, flexShrink: 0,
          }}>
            <span style={{ fontSize: '13px', color: G.textSec }}>
              {greeting}, <span style={{ color: G.textPri }}>{user?.name?.split(' ')[0]}</span>
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '5px 12px',
                background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '8px',
              }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={11} color={G.textSec} />
                </div>
                <span style={{ fontSize: '12px', color: G.textPri }}>{user?.name}</span>
                <span style={{ fontSize: '10px', color: G.textSec, background: 'rgba(255,255,255,0.04)', border: `1px solid rgba(255,255,255,0.07)`, borderRadius: '99px', padding: '1px 7px' }}>
                  {user?.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '6px 11px', borderRadius: '7px',
                  background: 'transparent', border: `1px solid rgba(255,255,255,0.07)`,
                  color: G.textSec, fontSize: '12px', fontFamily: G.font,
                }}
              >
                <LogOut size={11} /> Sign out
              </button>
            </div>
          </header>

          {/* Page content — all child pages render here */}
          <main style={{
            flex: 1,
            padding: '28px',
            overflowY: 'auto',
          }}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  )
}