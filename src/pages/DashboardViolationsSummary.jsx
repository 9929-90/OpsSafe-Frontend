import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield, AlertTriangle, Clock, XCircle, Activity, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { violationAPI } from '../services/api'

// ─── Design tokens (matches your system) ─────────────────────────────────────
const C = {
  bgCard:   'rgba(255,255,255,0.02)',
  border:   'rgba(255,255,255,0.06)',
  border2:  'rgba(255,255,255,0.1)',
  textPri:  '#e5e7eb',
  textSec:  '#6b7280',
  green:    '#22c55e', greenBg: 'rgba(34,197,94,0.08)',  greenBdr: 'rgba(34,197,94,0.2)',
  amber:    '#f59e0b', amberBg: 'rgba(245,158,11,0.08)', amberBdr: 'rgba(245,158,11,0.22)',
  red:      '#ef4444', redBg:   'rgba(239,68,68,0.08)',  redBdr:   'rgba(239,68,68,0.22)',
  blue:     '#3b82f6', blueBg:  'rgba(59,130,246,0.08)', blueBdr:  'rgba(59,130,246,0.22)',
  violet:   '#a78bfa', violetBg:'rgba(167,139,250,0.08)',violetBdr:'rgba(167,139,250,0.22)',
}

const SUMMARY_SLOTS = [
  { key: 'MISSED',     label: 'Missed',      icon: Clock,         color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr  },
  { key: 'SLA_BREACH', label: 'SLA Breach',  icon: XCircle,       color: C.red,    bg: C.redBg,    bdr: C.redBdr    },
  { key: 'DELAYED',    label: 'Delayed',     icon: Activity,      color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr   },
  { key: 'STUCK',      label: 'Stuck',       icon: AlertTriangle, color: C.violet, bg: C.violetBg, bdr: C.violetBdr },
]

/**
 * Drop this into your Dashboard page as a summary widget.
 * Usage:
 *   import DashboardViolationsSummary from '../components/DashboardViolationsSummary'
 *   <DashboardViolationsSummary />
 */
export default function DashboardViolationsSummary() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    violationAPI.summary()
      .then(({ data }) => setSummary(data?.data ?? data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const total = summary
    ? Object.values(summary).reduce((s, v) => s + (typeof v === 'number' ? v : 0), 0)
    : 0

  const allClear = !loading && total === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ background: C.bgCard, border: `1px solid ${allClear ? 'rgba(34,197,94,0.15)' : C.border}`, borderRadius: '12px', overflow: 'hidden' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Shield size={13} color={allClear ? C.green : C.red} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>SLA Status</span>
          {!loading && total > 0 && (
            <span style={{ fontSize: '10px', color: C.red, background: C.redBg, border: `1px solid ${C.redBdr}`, borderRadius: '99px', padding: '1px 7px' }}>
              {total} active
            </span>
          )}
          {allClear && (
            <span style={{ fontSize: '10px', color: C.green, background: C.greenBg, border: `1px solid ${C.greenBdr}`, borderRadius: '99px', padding: '1px 7px' }}>
              All clear
            </span>
          )}
        </div>
        <button
          onClick={() => navigate('/violations')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: C.textSec, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          View all <ChevronRight size={10} />
        </button>
      </div>

      {/* Summary grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: C.border }}>
        {SUMMARY_SLOTS.map(slot => {
          const count = summary?.[slot.key] ?? 0
          const Icon  = slot.icon
          const hasViolations = count > 0

          return (
            <motion.button
              key={slot.key}
              onClick={() => navigate(`/violations?type=${slot.key}`)}
              whileHover={{ background: 'rgba(255,255,255,0.04)' }}
              style={{
                background: C.bgCard,
                border: 'none', cursor: 'pointer',
                padding: '16px 18px', textAlign: 'left',
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: hasViolations ? slot.bg : 'rgba(255,255,255,0.04)', border: `1px solid ${hasViolations ? slot.bdr : C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={11} color={hasViolations ? slot.color : C.textSec} />
                </div>
                {loading && <div style={{ width: '20px', height: '12px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }} />}
              </div>
              <div style={{ fontSize: '20px', fontWeight: 300, color: hasViolations ? slot.color : '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>
                {loading ? '—' : count}
              </div>
              <div style={{ fontSize: '10px', color: C.textSec, marginTop: '4px' }}>{slot.label}</div>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}