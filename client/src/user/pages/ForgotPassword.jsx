import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import {
  TaskFlowLogo,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
} from '../../components/Icons';
import AuthBackground from '../components/AuthBackground';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState('');
  const [emailSent, setEmailSent] = useState(true);

  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const requestOtp = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error('Vui lòng nhập email');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: trimmed });
      setSent(true);
      if (data.data?.devResetUrl) {
        setDevResetUrl(data.data.devResetUrl);
        setEmailSent(data.data.emailSent ?? false);
        setOtpSent(false);
      } else {
        setOtpSent(true);
        setEmailSent(true);
        setCooldown(60);
      }
      toast.success(data.message || 'Đã gửi mã OTP về Gmail của bạn');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 404
          ? 'Không kết nối được API backend. Kiểm tra cấu hình máy chủ.'
          : 'Gửi yêu cầu thất bại');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleVerifyOtpAndReset = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      toast.error('Vui lòng nhập đúng mã OTP gồm 6 chữ số');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        email: email.trim(),
        otp: cleanOtp,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      toast.success(data.message || 'Đặt lại mật khẩu thành công!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn');
    } finally {
      setLoading(false);
    }
  };

  const getInternalResetPath = (url) => {
    if (!url) return '/reset-password';
    try {
      const parsed = new URL(url);
      return `${parsed.pathname}${parsed.search}`;
    } catch {
      const queryIdx = url.indexOf('?');
      return queryIdx !== -1 ? `/reset-password${url.substring(queryIdx)}` : '/reset-password';
    }
  };

  return (
    <main className="auth-page" id="main-content">
      <AuthBackground />

      <div className="auth-box animate-fadein">
        <div className="auth-logo">
          <TaskFlowLogo size={46} />
          <span className="auth-brand-name">TaskFlow</span>
        </div>

        <div className="auth-badge-pill">
          {otpSent ? <ShieldCheckIcon size={14} /> : <MailIcon size={14} />}
          <span>{otpSent ? 'Xác nhận mã OTP & Mật khẩu mới' : 'Xác thực OTP qua Gmail'}</span>
        </div>

        <div className="auth-title">
          <h1>{otpSent ? 'Nhập mã OTP' : 'Quên mật khẩu'}</h1>
          <p>
            {otpSent
              ? `Mã OTP 6 chữ số đã gửi tới ${email.trim()} (hiệu lực 5 phút)`
              : 'Nhập email đã đăng ký — chúng tôi gửi mã OTP 6 chữ số về Gmail'}
          </p>
        </div>

        {sent && otpSent ? (
          <form className="auth-form" onSubmit={handleVerifyOtpAndReset} noValidate>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label className="form-label" htmlFor="forgot-otp" style={{ marginBottom: 0 }}>Mã OTP (6 chữ số) *</label>
                <button
                  type="button"
                  onClick={requestOtp}
                  disabled={loading || cooldown > 0}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: cooldown > 0 ? 'var(--text-muted)' : 'var(--primary)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
                    padding: 0,
                  }}
                >
                  {cooldown > 0 ? `Gửi lại (${cooldown}s)` : 'Gửi lại mã OTP'}
                </button>
              </div>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <ShieldCheckIcon size={18} />
                </span>
                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="form-input auth-input-with-icon"
                  placeholder="Nhập 6 chữ số OTP..."
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  style={{ letterSpacing: '0.25em', fontWeight: 700 }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="forgot-new-pw">Mật khẩu mới *</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <LockIcon size={18} />
                </span>
                <input
                  id="forgot-new-pw"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input auth-input-with-icon"
                  placeholder="Tối thiểu 6 ký tự..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  style={{ paddingRight: '2.75rem' }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="forgot-confirm-pw">Xác nhận mật khẩu mới *</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <LockIcon size={18} />
                </span>
                <input
                  id="forgot-confirm-pw"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="form-input auth-input-with-icon"
                  placeholder="Nhập lại mật khẩu mới..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  style={{ paddingRight: '2.75rem' }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  title={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showConfirmPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Đang xác nhận...' : 'Xác nhận OTP & Đổi mật khẩu'}
            </button>

            <button
              type="button"
              onClick={() => {
                setSent(false);
                setOtpSent(false);
                setOtp('');
                setNewPassword('');
                setConfirmPassword('');
              }}
              className="btn btn-secondary btn-full"
              style={{ marginTop: '0.5rem' }}
            >
              Đổi địa chỉ email khác
            </button>
          </form>
        ) : sent ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {emailSent
                ? 'Kiểm tra hộp thư (và thư rác).'
                : 'Đã tạo liên kết đặt lại mật khẩu thành công cho tài khoản của bạn.'}
            </p>

            {devResetUrl && (
              <div
                style={{
                  padding: '1rem',
                  background: 'rgba(99, 102, 241, 0.08)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  borderRadius: '0.75rem',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: 600, lineHeight: 1.5 }}>
                  ⚡ Chưa nhận được email? Bạn có thể bấm trực tiếp bên dưới:
                </p>
                <Link
                  to={getInternalResetPath(devResetUrl)}
                  className="btn btn-primary btn-full"
                  style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}
                >
                  Bấm vào đây để đặt lại mật khẩu ngay
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSent(false);
                setDevResetUrl('');
              }}
              className="btn btn-secondary btn-full"
              style={{ marginTop: '0.25rem' }}
            >
              Gửi lại hoặc đổi email khác
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSendOtp} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="forgot-email">Email *</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">
                  <MailIcon size={18} />
                </span>
                <input
                  id="forgot-email"
                  type="email"
                  className="form-input auth-input-with-icon"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Đang gửi mã OTP...' : 'Gửi mã OTP về Gmail'}
            </button>
          </form>
        )}

        <div className="auth-footer" style={{ marginTop: '1.25rem' }}>
          <Link to="/login">← Quay lại đăng nhập</Link>
        </div>
      </div>
    </main>
  );
}
