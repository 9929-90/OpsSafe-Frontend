import { motion } from 'framer-motion'

const STATS = [
  { label: 'Workflows Monitored', value: '12,400+' },
  { label: 'Uptime Guaranteed',   value: '99.9%'   },
  { label: 'Alerts Sent Today',   value: '3,821'   },
]

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-900 bg-grid-pattern bg-grid flex">

      {/* ── Left panel ────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14 relative overflow-hidden">

        {/* Ambient glow */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-500/6 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-brand-600/5 rounded-full blur-3xl translate-x-1/4 translate-y-1/4 pointer-events-none" />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 z-10"
        >
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">WorkflowMonitor</span>
        </motion.div>

        {/* Hero text */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="z-10"
        >
          <div className="flex items-center gap-2 mb-6">
            <span className="glow-dot" />
            <span className="text-brand-400 text-xs font-semibold uppercase tracking-widest">Live Monitoring</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-5">
            Never miss a<br />
            <span className="text-brand-400">workflow failure</span><br />
            again.
          </h1>
          <p className="text-zinc-400 text-base leading-relaxed max-w-sm font-normal">
            Real-time detection of failures, delays, and missed runs across all your automation workflows — with instant alerts before your clients notice.
          </p>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
                className="bg-surface-800/60 border border-surface-600/50 rounded-xl p-4"
              >
                <div className="text-brand-400 font-bold text-xl">{s.value}</div>
                <div className="text-zinc-500 text-xs mt-1 font-medium leading-tight">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex items-center gap-2 z-10"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
          <span className="text-zinc-500 text-xs font-medium">All systems operational</span>
        </motion.div>
      </div>

      {/* ── Right panel (form) ────────────────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-14 relative">
        <div className="absolute inset-0 bg-surface-800/40 lg:block hidden" />

        {/* Mobile logo */}
        <div className="absolute top-6 left-6 flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <span className="text-white font-bold text-base">WorkflowMonitor</span>
        </div>

        <div className="w-full max-w-md relative z-10">
          {children}
        </div>
      </div>
    </div>
  )
}