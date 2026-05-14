import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Shield } from 'lucide-react'
import { Helmet } from 'react-helmet'

const G = {
  green:    '#22c55e',
  greenDim: 'rgba(34,197,94,0.10)',
  greenBdr: 'rgba(34,197,94,0.20)',
  bg:       '#080808',
  card:     'rgba(255,255,255,0.025)',
  cardBdr:  'rgba(255,255,255,0.07)',
  divider:  'rgba(255,255,255,0.05)',
  textPri:  '#f1f5f9',
  textSec:  '#6b7280',
  textHint: '#374151',
  font:     "'DM Sans', sans-serif",
}

export default function Privacy() {
  const navigate = useNavigate()

  return (
    <>
      <Helmet>
        <title>Privacy Policy | OpsSafe</title>
        <meta name="description" content="Read the OpsSafe Privacy Policy to understand how we collect, use, and protect your data when you use our workflow monitoring platform." />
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
            <span style={{ fontSize: '10px', color: G.textSec }}>Privacy Policy</span>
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
            <Shield size={12} color={G.green} />
            <span style={{ fontSize: '11px', fontWeight: 400, color: G.textPri }}>Privacy Policy</span>
            <span style={{ fontSize: '10px', color: G.textHint, marginLeft: '4px' }}>Effective Date: [Add Date]</span>
          </div>

          {/* Dense text body */}
          <div style={{
            fontSize: '10.5px', color: G.textSec, lineHeight: 1.65,
            fontWeight: 300, letterSpacing: '0.01em',
            display: 'flex', flexDirection: 'column', gap: '10px',
          }}>
            <p>
              We respect your privacy and are committed to protecting your data. This Privacy Policy explains how we collect, use, and safeguard your information when you use our workflow monitoring platform.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>1. Information We Collect. </span>
              We collect account information including your name, email address, and organization details. Usage data includes workflow configurations, execution logs and metadata, and alert configurations. Technical data includes your IP address, browser type and device information, and API and webhook request metadata.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>2. How We Use Your Information. </span>
              We use your information to provide and operate the platform, monitor workflows and detect failures, send alerts and notifications, improve system performance and reliability, and ensure security and prevent abuse.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>3. Data Ownership. </span>
              You retain full ownership of your workflows, execution data, and integration data. We do not sell your data to third parties under any circumstances.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>4. Data Sharing. </span>
              We may share data with trusted service providers such as email and payment processors, when required by law, or to protect system integrity and security. We do not share your data for advertising or commercial purposes.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>5. Data Retention. </span>
              We retain data based on your subscription plan. Free plans have limited retention; paid plans receive extended retention. You may request deletion of your data at any time by contacting us.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>6. Security. </span>
              We apply encryption in transit, access control mechanisms, and secure authentication to protect your data. No system is perfectly secure, and we encourage users to protect their credentials.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>7. Your Rights. </span>
              You may access your data, update or correct your information, and request deletion of your account and associated data at any time.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>8. Changes to This Policy. </span>
              We may update this policy periodically. Continued use of the platform after changes are posted means you accept the updated policy. We will notify users of material changes where possible.
            </p>

            <p>
              <span style={{ color: G.textPri, fontWeight: 400 }}>9. Contact. </span>
              For any privacy concerns or data requests, please contact us at: <span style={{ color: G.green }}>your-email@example.com</span>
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
            <button onClick={() => navigate('/terms')} style={{ background: 'none', border: 'none', fontSize: '10px', color: G.textHint, cursor: 'pointer', fontFamily: G.font }}>Terms of Service</button>
            <button onClick={() => navigate('/security')} style={{ background: 'none', border: 'none', fontSize: '10px', color: G.textHint, cursor: 'pointer', fontFamily: G.font }}>Security</button>
          </div>
        </footer>
      </div>
    </>
  )
}