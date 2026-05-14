import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Helmet } from 'react-helmet'

const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  amber:    '#f59e0b',
  bg:       '#080808',
  card:     'rgba(255,255,255,0.025)',
  cardBdr:  'rgba(255,255,255,0.07)',
  divider:  'rgba(255,255,255,0.05)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  textHint: '#374151',
  font:     "'DM Sans', sans-serif",
}

export default function Security() {
  const navigate = useNavigate()

  return (
    <>
      <Helmet>
        <title>Security | OpsSafe</title>
        <meta name="description" content="Learn how OpsSafe protects your workflows and data with encryption, RBAC, JWT authentication, and proactive monitoring aligned with OWASP standards." />
      </Helmet>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,200;0,9..40,300;0,9..40,400;0,9..40,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; overflow: hidden; background: ${G.bg}; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
      `}</style>

      <div style={{
        height: '100vh', overflow: 'hidden',
        background: G.bg, fontFamily: G.font, color: G.textPri,
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Top bar */}
        <header style={{
          height: '44px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', borderBottom: `1px solid ${G.divider}`,
          background: 'rgba(8,8,8,0.95)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '22px', height: '22px', background: G.green, borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#fff' }}>OpsSafe</span>
            <span style={{ fontSize: '10px', color: G.textHint, margin: '0 4px' }}>·</span>
            <span style={{ fontSize: '10px', color: G.textSec }}>Security</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: G.green, animation: 'pulse 2s infinite', display: 'inline-block' }} />
              <span style={{ fontSize: '10px', color: G.green }}>All systems operational</span>
            </div>
            <button
              onClick={() => navigate('/')}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '4px 10px', borderRadius: '6px',
                background: G.greenDim, border: `1px solid ${G.greenBdr}`,
                color: G.green, fontSize: '11px', cursor: 'pointer', fontFamily: G.font,
              }}
            >
              <ArrowLeft size={10} /> Back
            </button>
          </div>
        </header>

        {/* Content area */}
        <main style={{
          flex: 1, overflow: 'hidden',
          padding: '20px 28px',
          display: 'flex', flexDirection: 'column', gap: '14px',
        }}>
          {/* Title row + stats */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: `1px solid ${G.divider}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={12} color={G.green} />
              <span style={{ fontSize: '11px', fontWeight: 400, color: G.textPri }}>Security</span>
            </div>
            <div style={{ display: 'flex', gap: '20px' }}>
              {[
                { label: 'Encryption', value: 'TLS 1.3' },
                { label: 'Auth', value: 'JWT + RBAC' },
                { label: 'Compliance', value: 'OWASP' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '10px', color: G.textHint }}>{s.label}:</span>
                  <span style={{ fontSize: '10px', color: G.green, fontWeight: 400 }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dense text body */}
          <div style={{
            fontSize: '10.5px', color: G.textSec, lineHeight: 1.65,
            fontWeight: 300, letterSpacing: '0.01em',
            display: 'flex', flexDirection: 'column', gap: '10px',
          }}>
            <p>
              We take security seriously and design our platform to protect your workflows, data, and operations at every layer of the stack.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>1. Infrastructure Security. </span>
              Our platform is hosted on secure cloud infrastructure with network isolation, firewall protection, and continuous monitoring to detect and respond to threats in real time.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>2. Data Protection. </span>
              All data transmitted to and from our platform is encrypted in transit using HTTPS/TLS. Sensitive data is stored using secure storage practices with controlled access limited to authorized personnel and systems.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>3. Authentication &amp; Access Control. </span>
              We use JWT-based authentication combined with Role-Based Access Control (RBAC). Permissions are enforced at the organization level, ensuring members can only access resources they are authorized to view or modify.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>4. Application Security. </span>
              All inputs are validated and sanitized. Our application is developed following OWASP standards to protect against common vulnerabilities including injection attacks, CSRF, and XSS. We apply regular updates and security patches.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>5. Monitoring &amp; Alerts. </span>
              We operate real-time system monitoring with automated alerts for suspicious activity. Critical actions are recorded through audit logging to support investigation and compliance.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>6. Integrations Security. </span>
              All integrations, including n8n, use API key-based authentication. Webhooks are validated on receipt. Rate limiting and abuse protection mechanisms are applied to all integration endpoints.
            </p>

            <p>
              <span style={{ color: G.amber, fontWeight: 400 }}>7. Incident Response. </span>
              In the event of a security incident, we immediately investigate, contain and mitigate the issue, and communicate transparently with affected users. Our goal is to minimize impact and prevent recurrence.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>8. Your Responsibility. </span>
              Keep your credentials and API keys secure. Rotate keys regularly. Use strong and unique passwords. Do not share account access with unauthorized individuals.
            </p>

            <p>
              <span style={{ color: G.amber, fontWeight: 400 }}>9. Reporting Vulnerabilities. </span>
              If you discover a security vulnerability, please report it responsibly to: <span style={{ color: G.green }}>security@yourdomain.com</span> — We appreciate and encourage responsible disclosure.
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer style={{
          height: '36px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', borderTop: `1px solid ${G.divider}`,
        }}>
          <span style={{ fontSize: '10px', color: G.textHint }}>© {new Date().getFullYear()} OpsSafe. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '14px' }}>
            <button onClick={() => navigate('/privacy')} style={{ background: 'none', border: 'none', fontSize: '10px', color: G.textHint, cursor: 'pointer', fontFamily: G.font }}>Privacy Policy</button>
            <button onClick={() => navigate('/terms')} style={{ background: 'none', border: 'none', fontSize: '10px', color: G.textHint, cursor: 'pointer', fontFamily: G.font }}>Terms of Service</button>
          </div>
        </footer>
      </div>
    </>
  )
}