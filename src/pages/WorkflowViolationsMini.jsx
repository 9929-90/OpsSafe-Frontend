import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Clock, XCircle, Activity, ChevronRight, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { violationAPI } from '../services/api'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg:       '#0a0a0a',
  bgCard:   'rgba(255,255,255,0.02)',
  border:   'rgba(255,255,255,0.06)',
  border2:  'rgba(255,255,255,0.1)',
  textPri:  '#e5e7eb',
  textSec:  '#6b7280',
  green:    '#22c55e', greenBg: 'rgba(34,197,94,0.08)',   greenBdr: 'rgba(34,197,94,0.2)',
  amber:    '#f59e0b', amberBg: 'rgba(245,158,11,0.08)',  amberBdr: 'rgba(245,158,11,0.22)',
  red:      '#ef4444', redBg:   'rgba(239,68,68,0.08)',   redBdr:   'rgba(239,68,68,0.22)',
  blue:     '#3b82f6', blueBg:  'rgba(59,130,246,0.08)',  blueBdr:  'rgba(59,130,246,0.22)',
  violet:   '#a78bfa', violetBg:'rgba(167,139,250,0.08)', violetBdr:'rgba(167,139,250,0.22)',
}

const VIOLATION_META = {
  MISSED:     { label: 'Missed',     color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr,  icon: Clock          },
  DELAYED:    { label: 'Delayed',    color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr,   icon: Activity       },
  SLA_BREACH: { label: 'SLA Breach', color: C.red,    bg: C.redBg,    bdr: C.redBdr,    icon: XCircle        },
  STUCK:      { label: 'Stuck',      color: C.violet, bg: C.violetBg, bdr: C.violetBdr, icon: AlertTriangle  },
}

const SEVERITY_META = {
  LOW:      { color: C.green,  bg: C.greenBg,  bdr: C.greenBdr  },
  MEDIUM:   { color: C.blue,   bg: C.blueBg,   bdr: C.blueBdr   },
  HIGH:     { color: C.amber,  bg: C.amberBg,  bdr: C.amberBdr  },
  CRITICAL: { color: C.red,    bg: C.redBg,    bdr: C.redBdr    },
}

/**
 * Drop this component anywhere on the WorkflowDetail page.
 * Props:
 *   workflowId  — UUID string (required)
 *   limit       — max rows to show (default 5)
 */
export default function WorkflowViolationsMini({ workflowId, limit = 5 }) {
  const navigate = useNavigate()
  const [violations, setViolations] = useState([])
  const [total, setTotal]           = useState(0)
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    if (!workflowId) return
    setLoading(true)
    violationAPI.listByWorkflow(workflowId, { page: 0, size: limit, sort: 'detectedAt,desc' })
      .then(({ data }) => {
        const payload = data?.data ?? data
        setViolations(payload?.content ?? [])
        setTotal(payload?.totalElements ?? 0)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [workflowId, limit])

  if (loading) {
    return (
      <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '18px' }}>
        <div style={{ fontSize: '11px', color: C.textSec, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>SLA Violations</div>
        <div style={{ fontSize: '12px', color: C.textSec, textAlign: 'center', padding: '16px' }}>Loading…</div>
      </div>
    )
  }

  return (
    <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: '12px', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Shield size={13} color={violations.length > 0 ? C.red : C.textSec} />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#fff' }}>SLA Violations</span>
          {total > 0 && (
            <span style={{ fontSize: '10px', color: C.red, background: C.redBg, border: `1px solid ${C.redBdr}`, borderRadius: '99px', padding: '1px 7px' }}>
              {total}
            </span>
          )}
        </div>
        {total > limit && (
          <button
            onClick={() => navigate(`/violations?workflowId=${workflowId}`)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: C.textSec, fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            View all <ChevronRight size={10} />
          </button>
        )}
      </div>

      {/* No violations */}
      {violations.length === 0 ? (
        <div style={{ padding: '28px', textAlign: 'center' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: C.greenBg, border: `1px solid ${C.greenBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
            <Shield size={14} color={C.green} />
          </div>
          <div style={{ fontSize: '12px', color: C.textSec }}>No violations detected</div>
        </div>
      ) : (
        violations.map((v, i) => {
          const meta    = VIOLATION_META[v.violationType] || {}
          const sevMeta = SEVERITY_META[v.severity]      || {}
          const Icon    = meta.icon || AlertTriangle

          return (
            <motion.div
              key={v.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 18px',
                borderBottom: i < violations.length - 1 ? `1px solid rgba(255,255,255,0.03)` : 'none',
                cursor: 'default',
              }}
            >
              {/* Left: icon + type + time */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: meta.bg, border: `1px solid ${meta.bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={11} color={meta.color} />
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: meta.color }}>{meta.label}</div>
                  <div style={{ fontSize: '10px', color: C.textSec, marginTop: '1px' }}>
                    {v.detectedAt ? new Date(v.detectedAt).toLocaleString() : '—'}
                  </div>
                </div>
              </div>

              {/* Right: severity + resolved badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{
                  fontSize: '9px', padding: '2px 7px', borderRadius: '99px',
                  color: sevMeta.color, background: sevMeta.bg, border: `1px solid ${sevMeta.bdr}`,
                }}>
                  {v.severity}
                </span>
                {v.resolvedAt
                  ? <span style={{ fontSize: '9px', padding: '2px 7px', borderRadius: '99px', color: C.green, background: C.greenBg, border: `1px solid ${C.greenBdr}` }}>OK</span>
                  : <span style={{ fontSize: '9px', padding: '2px 7px', borderRadius: '99px', color: C.amber, background: C.amberBg, border: `1px solid ${C.amberBdr}` }}>Active</span>
                }
              </div>
            </motion.div>
          )
        })
      )}
    </div>
  )
}