import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const GOOGLE_REDIRECT_PENDING_KEY = 'taskflow_google_redirect_pending';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => readStoredUser());
  const [bootstrapping, setBootstrapping] = useState(false);
  const [googleRedirectPending, setGoogleRedirectPending] = useState(false);

  const loginWithGoogleFirebase = useCallback(async (firebaseUser) => {
    let idToken = null;
    try {
      idToken = await firebaseUser.getIdToken();
    } catch (_) {}

    const payload = {
      idToken,
      name: firebaseUser.displayName,
      email: firebaseUser.email,
      avatar_url: firebaseUser.photoURL,
      google_id: firebaseUser.uid,
    };

    // Gửi trực tiếp lên backend để lưu/đồng bộ vào MySQL database
    const res = await api.post('/auth/google-firebase', payload);
    const data = res.data;
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    if (data.data.user?.role === 'admin') {
      localStorage.setItem('adminToken', data.data.accessToken);
      localStorage.setItem('adminUser', JSON.stringify(data.data.user));
    }
    setUser(data.data.user);
    return data;
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const pendingGoogle = sessionStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
      sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);

      if (!pendingGoogle) {
        setBootstrapping(false);
        return;
      }

      try {
        const { getGoogleRedirectResultOnce } = await import('../utils/googleAuth');
        const result = await getGoogleRedirectResultOnce().catch(() => null);
        if (cancelled) return;

        const firebaseUser = result?.user || null;
        if (!firebaseUser) {
          return;
        }

        setGoogleRedirectPending(true);
        await loginWithGoogleFirebase(firebaseUser);

        toast.success(`Xin chào, ${firebaseUser.displayName || firebaseUser.email}! 👋`);
        navigate('/dashboard', { replace: true });
      } catch (err) {
        // Bỏ qua lỗi missing-initial-state do trình duyệt chặn cookie redirect cũ
        if (err.code === 'auth/missing-initial-state' || err.message?.includes('missing initial state')) {
          return;
        }

        const isTimeout = err.code === 'ECONNABORTED' || err.message?.includes('timeout');
        const isNetworkErr = err.message === 'Network Error' || !err.response;

        if (err.response?.status === 404) {
          toast.error(
            'Không tìm thấy dịch vụ đăng nhập. Vui lòng thử lại sau.',
            { duration: 4000 }
          );
        } else if (isTimeout) {
          toast.error(
            'Máy chủ phản hồi chậm. Vui lòng đợi vài giây rồi thử lại.',
            { duration: 4000 }
          );
        } else if (isNetworkErr) {
          toast.error(
            'Không thể kết nối đến máy chủ lúc này. Vui lòng kiểm tra kết nối hoặc thử lại.',
            { duration: 4000 }
          );
        } else {
          toast.error(
            err.response?.data?.message ||
              err.message ||
              'Không đồng bộ được tài khoản với server. Thử lại hoặc kiểm tra Render.'
          );
        }
      } finally {
        if (!cancelled) {
          setGoogleRedirectPending(false);
          setBootstrapping(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loginWithGoogleFirebase, navigate]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    if (data.data.user?.role === 'admin') {
      localStorage.setItem('adminToken', data.data.accessToken);
      localStorage.setItem('adminUser', JSON.stringify(data.data.user));
    }
    setUser(data.data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    try {
      const { auth } = await import('../config/firebase');
      const { signOut } = await import('firebase/auth');
      await signOut(auth);
    } catch {}
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    sessionStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    if (updatedUser?.role === 'admin') {
      localStorage.setItem('adminUser', JSON.stringify(updatedUser));
    }
    setUser(updatedUser);
  };

  if (googleRedirectPending) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          Đang đồng bộ tài khoản Google với server...
        </p>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        login,
        register,
        logout,
        setUser,
        updateUser,
        loginWithGoogleFirebase,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
