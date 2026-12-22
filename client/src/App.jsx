import { Component, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import GlobalTranslator from './components/GlobalTranslator';

const UserApp = lazy(() => import('./user/UserApp'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          id="main-content"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: '1.5rem',
            background: 'var(--bg, #f8fafc)',
            color: 'var(--text-primary, #0f172a)',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 420,
              width: '100%',
              background: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border, #e2e8f0)',
              borderRadius: 14,
              padding: '1.5rem',
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
            }}
          >
            <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: 700 }}>
              Trang vừa gặp sự cố hiển thị
            </h2>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--text-secondary, #475569)', lineHeight: 1.5 }}>
              Vui lòng tải lại trang để khôi phục phiên làm việc.
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 8,
                  border: 'none',
                  background: '#4f46e5',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Tải lại trang
              </button>
              <button
                type="button"
                onClick={() => { window.location.href = '/dashboard'; }}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 8,
                  border: '1px solid var(--border, #cbd5e1)',
                  background: 'transparent',
                  color: 'inherit',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Về Bảng nhiệm vụ
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function AppFallback() {
  return (
    <main id="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg, #f8fafc)' }}>
      <div style={{ width: 36, height: 36, border: '3px solid rgba(99, 102, 241, 0.2)', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
    </main>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <GlobalTranslator />
      <BrowserRouter>
        <Suspense fallback={<AppFallback />}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
            <Route path="/*" element={<UserApp />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
