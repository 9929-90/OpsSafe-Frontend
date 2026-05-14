import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { Helmet } from 'react-helmet'

const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  amber:    '#f59e0b',
  red:      '#ef4444',
  bg:       '#080808',
  divider:  'rgba(255,255,255,0.05)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  textHint: '#374151',
  font:     "'DM Sans', sans-serif",
}

export default function Terms() {
  const navigate = useNavigate()

  return (
    <>
      <Helmet>
        <title>Terms of Service | OpsSafe</title>
        <meta name="description" content="Read the OpsSafe Terms of Service to understand your rights, responsibilities, billing policies, and usage terms when using our workflow monitoring platform." />
      </Helmet>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,200;0,9..40,300;0,9..40,400;0,9..40,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; overflow: hidden; background: ${G.bg}; }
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
            <span style={{ fontSize: '10px', color: G.textSec }}>Terms of Service</span>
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
        </header>

        {/* Content area */}
        <main style={{
          flex: 1, overflow: 'hidden',
          padding: '20px 28px',
          display: 'flex', flexDirection: 'column', gap: '14px',
        }}>
          {/* Title row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '12px', borderBottom: `1px solid ${G.divider}` }}>
            <FileText size={12} color={G.green} />
            <span style={{ fontSize: '11px', fontWeight: 400, color: G.textPri }}>Terms of Service</span>
            <span style={{ fontSize: '10px', color: G.textHint, marginLeft: '4px' }}>Effective Date: [Add Date]</span>
          </div>

          {/* Dense text body */}
          <div style={{
            fontSize: '10.5px', color: G.textSec, lineHeight: 1.65,
            fontWeight: 300, letterSpacing: '0.01em',
            display: 'flex', flexDirection: 'column', gap: '10px',
          }}>
            <p>
              By using our platform, you agree to the following terms. Please read them carefully before accessing or using any part of the service.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>1. Use of Service. </span>
              You agree to use the platform only for lawful purposes and in compliance with all applicable laws and regulations. You must not abuse the system, attempt unauthorized access to any component, or disrupt platform operations in any way.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>2. Accounts. </span>
              You are responsible for maintaining the security of your account credentials. You must provide accurate and up-to-date information during registration. You are fully responsible for all activity that occurs under your account.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>3. Subscription &amp; Billing. </span>
              Paid plans are billed on a recurring basis as described at checkout. You may upgrade, downgrade, or cancel your subscription at any time. No refunds are issued unless required by applicable law. Failure to pay may result in service suspension.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>4. Data &amp; Usage Limits. </span>
              Each plan includes defined usage limits including number of monitored workflows, data retention duration, and feature access. Exceeding these limits may result in restricted access until your plan is upgraded.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>5. Intellectual Property. </span>
              All platform software, design, interfaces, and content are owned by us and protected by applicable intellectual property law. You retain full ownership of your own data submitted to the platform.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>6. Service Availability. </span>
              We strive for high availability but do not guarantee uninterrupted or error-free service. Scheduled maintenance and unforeseen outages may occur. We are not liable for any losses resulting from service downtime.
            </p>

            <p>
              <span style={{ color: G.amber, fontWeight: 400 }}>7. Limitation of Liability. </span>
              To the maximum extent permitted by law, we are not liable for data loss, business interruption, or indirect damages arising from use of the platform. Use the platform at your own risk.
            </p>

            <p>
              <span style={{ color: G.red, fontWeight: 400 }}>8. Termination. </span>
              We reserve the right to suspend or terminate accounts that violate these terms, abuse the platform, or pose a security risk to other users or our infrastructure, without prior notice.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>9. Changes to Terms. </span>
              We may update these terms at any time. Continued use of the platform after changes are posted constitutes acceptance of the revised terms.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>10. Contact. </span>
              For questions regarding these terms, contact us at: <span style={{ color: G.green }}>your-email@example.com</span>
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
            <button onClick={() => navigate('/security')} style={{ background: 'none', border: 'none', fontSize: '10px', color: G.textHint, cursor: 'pointer', fontFamily: G.font }}>Security</button>
          </div>
        </footer>
      </div>
    </>
  )
}