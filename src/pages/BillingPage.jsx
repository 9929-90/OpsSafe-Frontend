import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CreditCard, Zap, Shield, Building2, CheckCircle2,
  AlertCircle, XCircle, Loader2, BarChart3, Activity,
  GitBranch, Plug, CalendarDays, TrendingUp, Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { billingAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Helmet } from 'react-helmet'

const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  amber:    '#f59e0b',
  red:      '#ef4444',
  blue:     '#3b82f6',
  purple:   '#a855f7',
  bg:       '#080808',
  card:     'rgba(255,255,255,0.025)',
  cardBdr:  'rgba(255,255,255,0.07)',
  divider:  'rgba(255,255,255,0.05)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  textHint: '#374151',
  font:     "'DM Sans', sans-serif",
}

const PLAN_ACCENT = {
  BASIC:    G.textSec,
  STARTER:  G.blue,
  PRO:      G.green,
  BUSINESS: G.purple,
}

const PLAN_ICON = {
  BASIC:    Shield,
  STARTER:  Zap,
  PRO:      Sparkles,
  BUSINESS: Building2,
}

const STATUS_STYLE = {
  ACTIVE:             { color: G.green,   bg: `${G.green}12`,           label: 'Active'     },
  TRIALING:           { color: G.blue,    bg: `${G.blue}12`,            label: 'Trial'      },
  PAST_DUE:           { color: G.amber,   bg: `${G.amber}12`,           label: 'Past Due'   },
  CANCELED:           { color: G.red,     bg: `${G.red}12`,             label: 'Canceled'   },
  INACTIVE:           { color: G.textSec, bg: 'rgba(255,255,255,0.04)', label: 'Inactive'   },
  UNPAID:             { color: G.red,     bg: `${G.red}12`,             label: 'Unpaid'     },
  INCOMPLETE:         { color: G.amber,   bg: `${G.amber}12`,           label: 'Incomplete' },
  INCOMPLETE_EXPIRED: { color: G.red,     bg: `${G.red}12`,             label: 'Expired'    },
}

// Helper: unwrap ApiResponse<T> — backend always returns { success, data, message }
const unwrap = (res) => res?.data?.data ?? res?.data ?? null

// ─── Usage bar ────────────────────────────────────────────────────────────────
function UsageBar({ label, used, max, icon: Icon }) {
  const pct     = max > 0 ? Math.min((used / max) * 100, 100) : 0
  const color   = pct >= 90 ? G.red : pct >= 70 ? G.amber : G.green
  const isMaxed = max >= 999

  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Icon size={11} color={G.textSec} />
          <span style={{ fontSize: '11px', color: G.textSec }}>{label}</span>
        </div>
        <span style={{ fontSize: '11px', color: isMaxed ? G.green : G.textPri }}>
          {used} / {isMaxed ? '∞' : max}
        </span>
      </div>
      <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
        {!isMaxed ? (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            style={{ height: '100%', background: color, borderRadius: '99px' }}
          />
        ) : (
          <div style={{ height: '100%', background: `${G.green}40`, borderRadius: '99px', width: '100%' }} />
        )}
      </div>
    </div>
  )
}

// ─── Plan card ────────────────────────────────────────────────────────────────
function PlanCard({ plan, currentPlanType, onSelect, loading }) {
  const accent    = PLAN_ACCENT[plan.planType] ?? G.green
  const Icon      = PLAN_ICON[plan.planType]   ?? Shield
  const isCurrent = currentPlanType === plan.planType
  const isFree    = plan.priceMonthly === 0

  return (
    <motion.div
      whileHover={!isCurrent ? { y: -2 } : {}}
      style={{
        background: isCurrent ? `${accent}08` : G.card,
        border: `1px solid ${isCurrent ? accent + '35' : G.cardBdr}`,
        borderRadius: '14px', padding: '20px',
        position: 'relative', overflow: 'hidden',
        transition: 'border-color 0.15s',
      }}
    >
      {isCurrent && (
        <div style={{
          position: 'absolute', top: '12px', right: '12px',
          fontSize: '9px', fontWeight: 500, padding: '3px 8px',
          borderRadius: '99px', background: `${accent}20`,
          color: accent, border: `1px solid ${accent}30`,
          letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>Current</div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: `${accent}15`, border: `1px solid ${accent}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={14} color={accent} />
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>{plan.displayName}</div>
          <div style={{ fontSize: '11px', color: G.textSec, marginTop: '1px' }}>
            {isFree ? 'Free forever' : `$${plan.priceMonthly}/mo`}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '18px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {[
          { label: `${plan.maxWorkflows   >= 999  ? 'Unlimited' : plan.maxWorkflows}  workflows`    },
          { label: `${plan.maxRules       >= 999  ? 'Unlimited' : plan.maxRules}      rules`         },
          { label: `${plan.maxRunsPerDay  >= 9999 ? 'Unlimited' : plan.maxRunsPerDay} runs/day`     },
          { label: `${plan.logRetentionDays}d log retention`                                          },
          { label: `${plan.maxIntegrations >= 999 ? 'Unlimited' : plan.maxIntegrations} integrations` },
          plan.slaMonitoringEnabled && { label: 'SLA monitoring' },
          plan.alertingEnabled      && { label: 'Alerting'       },
        ].filter(Boolean).map((f, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <CheckCircle2 size={10} color={accent} />
            <span style={{ fontSize: '11px', color: G.textSec }}>{f.label}</span>
          </div>
        ))}
      </div>

      {!isCurrent && !isFree && (
        <button
          onClick={() => onSelect(plan.planType)}
          disabled={loading}
          style={{
            width: '100%', padding: '8px 0', borderRadius: '8px',
            background: `${accent}15`, border: `1px solid ${accent}30`,
            color: accent, fontSize: '12px', fontFamily: G.font,
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
            transition: 'all 0.15s', opacity: loading ? 0.5 : 1,
          }}
        >
          {loading
            ? <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} />
            : <ArrowUpRight size={11} />}
          {loading ? 'Redirecting…' : 'Upgrade'}
        </button>
      )}
      {isCurrent && (
        <div style={{ padding: '8px 0', textAlign: 'center', fontSize: '11px', color: G.textSec }}>
          Your current plan
        </div>
      )}
      {!isCurrent && isFree && (
        <div style={{ padding: '8px 0', textAlign: 'center', fontSize: '11px', color: G.textSec }}>
          Free plan
        </div>
      )}
    </motion.div>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.INACTIVE
  return (
    <span style={{
      fontSize: '11px', padding: '3px 10px', borderRadius: '99px',
      color: s.color, background: s.bg, border: `1px solid ${s.color}28`,
    }}>{s.label}</span>
  )
}

// ─── Billing page ─────────────────────────────────────────────────────────────
export default function BillingPage() {
  const [plans,             setPlans]             = useState([])
  const [subscription,      setSubscription]      = useState(null)
  const [usage,             setUsage]             = useState(null)
  const [loadingPage,       setLoadingPage]       = useState(true)
  const [checkoutLoading,   setCheckoutLoading]   = useState(null)
  const [cancelLoading,     setCancelLoading]     = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Plans and usage in parallel — both should always succeed
        const [plansRes, usageRes] = await Promise.all([
          billingAPI.getPlans(),
          billingAPI.getUsage().catch(() => null),
        ])

        // Backend wraps in ApiResponse<T> → { success, data, message }
        const plansData = unwrap(plansRes)
        setPlans(Array.isArray(plansData) ? plansData : [])

        const usageData = unwrap(usageRes)
        if (usageData) setUsage(usageData)

        // Subscription is optional — user may have none yet
        const subRes = await billingAPI.getSubscription().catch(() => null)
        const subData = unwrap(subRes)
        // subData may be null if no subscription exists — that's valid, leave state as null
        setSubscription(subData ?? null)
      } catch (err) {
        console.error('Billing fetch error:', err)
        toast.error('Failed to load billing info')
      } finally {
        setLoadingPage(false)
      }
    }
    fetchAll()
  }, [])

  const handleSelectPlan = async (planType) => {
    setCheckoutLoading(planType)
    try {
      const res     = await billingAPI.createCheckoutSession(planType)
      const payload = unwrap(res)
      if (payload?.checkoutUrl) {
        window.location.href = payload.checkoutUrl
      } else {
        toast.error('No checkout URL returned')
      }
    } catch (e) {
      toast.error(e.response?.data?.message ?? 'Failed to start checkout')
    } finally {
      setCheckoutLoading(null)
    }
  }

  const handleCancel = async () => {
    setCancelLoading(true)
    try {
      const res     = await billingAPI.cancelSubscription()
      const payload = unwrap(res)
      toast.success(payload?.message ?? 'Subscription cancellation scheduled')
      setSubscription(prev => prev ? { ...prev, cancelAtPeriodEnd: true } : prev)
      setShowCancelConfirm(false)
    } catch (e) {
      toast.error(e.response?.data?.message ?? 'Failed to cancel subscription')
    } finally {
      setCancelLoading(false)
    }
  }

  const currentPlanType = subscription?.planType ?? 'BASIC'
  const isActive        = subscription?.status === 'ACTIVE' || subscription?.status === 'TRIALING'
  const canCancel       = isActive && !subscription?.cancelAtPeriodEnd && subscription?.stripeSubscriptionId

  const fmtDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <>
      <Helmet><title>Billing | OpsSafe</title></Helmet>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,200;0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${G.bg}; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
        @keyframes spin  { to { transform: rotate(360deg) } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 99px; }
      `}</style>

      <div style={{ minHeight: '100vh', background: G.bg, fontFamily: G.font, color: G.textPri, fontWeight: 300 }}>

        {/* Header */}
        <header style={{
          height: '52px', display: 'flex', alignItems: 'center',
          padding: '0 32px', borderBottom: `1px solid ${G.divider}`,
          background: 'rgba(8,8,8,0.9)', backdropFilter: 'blur(10px)',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={13} color={G.green} />
            <span style={{ fontSize: '13px', color: G.textSec }}>Billing &amp; Plans</span>
          </div>
        </header>

        {/* Content */}
        <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {loadingPage ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <Loader2 size={20} color={G.textSec} style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <>
              {/* ── Subscription + Usage row ── */}
              <motion.div
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}
              >
                {/* Subscription card */}
                <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '14px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CreditCard size={13} color={G.green} />
                      <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Subscription</span>
                    </div>
                    {subscription?.status && <StatusBadge status={subscription.status} />}
                  </div>

                  {subscription ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', color: G.textSec }}>Plan</span>
                        <span style={{ fontSize: '12px', color: PLAN_ACCENT[subscription.planType] ?? G.textPri, fontWeight: 400 }}>
                          {subscription.planType}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', color: G.textSec, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CalendarDays size={10} /> Period start
                        </span>
                        <span style={{ fontSize: '11px', color: G.textPri }}>{fmtDate(subscription.currentPeriodStart)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '11px', color: G.textSec, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CalendarDays size={10} /> Renews
                        </span>
                        <span style={{ fontSize: '11px', color: subscription.cancelAtPeriodEnd ? G.amber : G.textPri }}>
                          {subscription.cancelAtPeriodEnd
                            ? `Cancels ${fmtDate(subscription.currentPeriodEnd)}`
                            : fmtDate(subscription.currentPeriodEnd)}
                        </span>
                      </div>
                      {subscription.lastPaymentStatus && (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', color: G.textSec }}>Last payment</span>
                          <span style={{ fontSize: '11px', color: subscription.lastPaymentStatus === 'paid' ? G.green : G.red }}>
                            {subscription.lastPaymentStatus}
                          </span>
                        </div>
                      )}

                      {subscription.cancelAtPeriodEnd && (
                        <div style={{ marginTop: '4px', padding: '8px 10px', borderRadius: '8px', background: `${G.amber}10`, border: `1px solid ${G.amber}25`, display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <AlertCircle size={11} color={G.amber} />
                          <span style={{ fontSize: '11px', color: G.amber }}>
                            Will not renew after {fmtDate(subscription.currentPeriodEnd)}
                          </span>
                        </div>
                      )}

                      {canCancel && (
                        <button
                          onClick={() => setShowCancelConfirm(true)}
                          style={{
                            marginTop: '4px', padding: '7px 12px', borderRadius: '8px',
                            background: 'transparent', border: `1px solid ${G.red}30`,
                            color: G.red, fontSize: '11px', fontFamily: G.font,
                            display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer',
                          }}
                        >
                          <XCircle size={10} /> Cancel subscription
                        </button>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: '20px 0', textAlign: 'center' }}>
                      <div style={{ fontSize: '12px', color: G.textSec, marginBottom: '8px' }}>No active subscription</div>
                      <div style={{ fontSize: '11px', color: G.textHint }}>Choose a plan below to get started</div>
                    </div>
                  )}
                </div>

                {/* Usage card */}
                <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '14px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <BarChart3 size={13} color={G.green} />
                    <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Usage</span>
                  </div>
                  {usage ? (
                    <>
                      <UsageBar label="Workflows"    used={usage.workflowCount}    max={usage.maxWorkflows}    icon={GitBranch} />
                      <UsageBar label="Rules"        used={usage.ruleCount}        max={usage.maxRules}        icon={Zap}       />
                      <UsageBar label="Runs today"   used={usage.runCountToday}    max={usage.maxRunsPerDay}   icon={Activity}  />
                      <UsageBar label="Integrations" used={usage.integrationCount} max={usage.maxIntegrations} icon={Plug}      />
                    </>
                  ) : (
                    <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '12px', color: G.textSec }}>
                      Usage data unavailable
                    </div>
                  )}
                </div>
              </motion.div>

              {/* ── Plans grid ── */}
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <TrendingUp size={13} color={G.green} />
                  <span style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Available Plans</span>
                </div>

                {plans.length === 0 ? (
                  <div style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '14px', padding: '32px', textAlign: 'center', fontSize: '12px', color: G.textSec }}>
                    No plans available
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                    {plans.map((plan, i) => (
                      <motion.div key={plan.planType} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
                        <PlanCard
                          plan={plan}
                          currentPlanType={currentPlanType}
                          onSelect={handleSelectPlan}
                          loading={checkoutLoading === plan.planType}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* ── Subscription ID ── */}
              {subscription?.stripeSubscriptionId && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
                  style={{ background: G.card, border: `1px solid ${G.cardBdr}`, borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={11} color={G.textSec} />
                    <span style={{ fontSize: '11px', color: G.textSec }}>Subscription ID</span>
                    <code style={{ fontSize: '10px', color: G.textHint, fontFamily: 'monospace', background: 'rgba(255,255,255,0.04)', padding: '2px 7px', borderRadius: '5px' }}>
                      {subscription.stripeSubscriptionId}
                    </code>
                  </div>
                  <span style={{ fontSize: '10px', color: G.textHint }}>Keep this for support requests</span>
                </motion.div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ── Cancel confirmation modal ── */}
      <AnimatePresence>
        {showCancelConfirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowCancelConfirm(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              style={{ background: '#111', border: `1px solid ${G.cardBdr}`, borderRadius: '16px', padding: '28px', width: '380px', fontFamily: G.font }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: `${G.red}12`, border: `1px solid ${G.red}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <XCircle size={14} color={G.red} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 400, color: G.textPri }}>Cancel subscription</div>
                  <div style={{ fontSize: '11px', color: G.textSec, marginTop: '1px' }}>This action cannot be undone easily</div>
                </div>
              </div>

              <p style={{ fontSize: '12px', color: G.textSec, lineHeight: 1.7, marginBottom: '20px' }}>
                Your subscription will remain active until{' '}
                <strong style={{ color: G.textPri }}>{fmtDate(subscription?.currentPeriodEnd)}</strong>,
                after which it will downgrade to the free BASIC plan.
              </p>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  style={{ flex: 1, padding: '9px', borderRadius: '9px', background: 'transparent', border: `1px solid ${G.cardBdr}`, color: G.textSec, fontSize: '12px', fontFamily: G.font, cursor: 'pointer' }}
                >
                  Keep subscription
                </button>
                <button
                  onClick={handleCancel}
                  disabled={cancelLoading}
                  style={{ flex: 1, padding: '9px', borderRadius: '9px', background: `${G.red}15`, border: `1px solid ${G.red}30`, color: G.red, fontSize: '12px', fontFamily: G.font, cursor: cancelLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', opacity: cancelLoading ? 0.6 : 1 }}
                >
                  {cancelLoading
                    ? <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} />
                    : <XCircle size={11} />}
                  {cancelLoading ? 'Canceling…' : 'Yes, cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}