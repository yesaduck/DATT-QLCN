import { AdminAuthProvider } from './context/AdminAuthContext';
import AdminRoutes from './AdminRoutes';
import { Toaster } from 'react-hot-toast';
import './index.css';

const toastOptions = {
  style: {
    background: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
    maxWidth: '360px',
    padding: '10px 12px',
    fontSize: '0.82rem',
    lineHeight: 1.4,
  },
  duration: 2600,
  success: {
    duration: 2200,
    iconTheme: { primary: '#10b981', secondary: '#ffffff' },
  },
  error: {
    duration: 3800,
    iconTheme: { primary: '#ef4444', secondary: '#ffffff' },
  },
};

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminRoutes />
      <Toaster
        position="bottom-right"
        gutter={8}
        toastOptions={toastOptions}
        containerStyle={{ zIndex: 20000, bottom: 16, right: 16 }}
      />
    </AdminAuthProvider>
  );
}
