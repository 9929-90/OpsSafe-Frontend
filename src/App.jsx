import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'   // ← shared sidebar + header layout

// Public pages
import Home     from './pages/Home'
import Login    from './pages/Login'
import Register from './pages/Register'
import Privacy  from './pages/Privacy'
import Terms    from './pages/Terms'
import Security from './pages/Security'

// App pages (rendered inside AppLayout)
import Dashboard          from './pages/Dashboard'
import AdminPanel         from './pages/AdminPanel'
import WorkflowsPage      from './pages/WorkflowsPage'
import WorkflowDetail     from './pages/WorkflowDetailPage'
import AlertsPage         from './pages/AlertPage'
import ViolationsPage     from './pages/ViolationPage'
import RulesPage          from './pages/RulesPage'
import N8nIntegrationPage from './pages/N8nIntegrationPage'
import BillingPage        from './pages/BillingPage'
import OrganizationPage   from './pages/OrganizationPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e242c',
              color: '#f4f4f5',
              border: '1px solid #2e3a48',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: '400',
              padding: '12px 16px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#0a0a0a' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#0a0a0a' } },
          }}
        />

        <Routes>
          {/* ── Public routes ───────────────────────────── */}
          <Route path="/"         element={<Home />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/privacy"  element={<Privacy />} />
          <Route path="/terms"    element={<Terms />} />
          <Route path="/security" element={<Security />} />

          {/* ── Protected app routes (all share AppLayout) ─ */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

            <Route path="/dashboard"        element={<Dashboard />} />
            <Route path="/workflows"        element={<WorkflowsPage />} />
            <Route path="/workflows/:workflowId" element={<WorkflowDetail />} />
            <Route path="/alerts"           element={<AlertsPage />} />
            <Route path="/violations"       element={<ViolationsPage />} />
            <Route path="/rules"            element={<RulesPage />} />
            <Route path="/integrations/n8n" element={<N8nIntegrationPage />} />
            <Route path="/billing"          element={<BillingPage />} />
            <Route path="/organizations"    element={<OrganizationPage />} />

          </Route>

          <Route path="/admin" element={
  <ProtectedRoute allowedRoles={['ADMIN', 'SUPERADMIN']}>
    <AdminPanel />
  </ProtectedRoute>
} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

      </BrowserRouter>
    </AuthProvider>
  )
}