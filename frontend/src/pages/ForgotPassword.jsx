import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: email, 2: otp+new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const requestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/forgot-password', { email });
      setDemoOtp(res.data.demoOtp);
      setMsg('OTP generated (demo mode — shown below).');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await API.post('/auth/reset-password', { email, otp, newPassword });
      setMsg('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="kv-page auth-page kv-auth-page kv-forgot-page">
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <section className="auth-shell" style={{ justifyContent: 'center' }}>
        <div className="auth-card glass-card reveal-up">
          <div className="brand-mark">🔑</div>
          <h2>Forgot Password</h2>
          <p className="muted">
            {step === 1 ? 'Enter your account email to receive an OTP.' : 'Enter the OTP and your new password.'}
          </p>

          {error && <div className="alert alert-error" role="alert" aria-live="assertive">{error}</div>}
          {msg && <div className="alert alert-success" role="status" aria-live="polite">{msg}</div>}

          {demoOtp && (
            <div className="alert alert-success" role="status" aria-live="polite" style={{ fontWeight: 700 }}>
              Demo OTP: {demoOtp}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={requestOtp} className="form-stack" aria-busy={loading}>
              <label className="field">
                <span>Email Address</span>
                <input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </label>
              <button type="submit" className="primary-btn shine-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={resetPassword} className="form-stack" aria-busy={loading}>
              <label className="field">
                <span>OTP Code</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  maxLength={6}
                  required
                />
              </label>
              <label className="field">
                <span>New Password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  required
                />
              </label>
              <label className="field">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                />
              </label>
              <button type="submit" className="primary-btn shine-btn" disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          <p className="switch-link">
            <Link to="/login">← Back to Login</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;