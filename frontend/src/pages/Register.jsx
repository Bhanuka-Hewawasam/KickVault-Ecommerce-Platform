import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('email', res.data.email);
      localStorage.setItem('userId', res.data.userId);
      navigate('/shop');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="kv-page auth-page register-bg kv-auth-page kv-register-page">
      <div className="orb orb-one" />
      <div className="orb orb-three" />
      <section className="auth-shell reverse">
        <div className="auth-card glass-card reveal-up">
          <div className="brand-mark">✨</div>
          <h2>Create Account</h2>
          <p className="muted">Join KickVault and start shopping today.</p>

          {error && <div className="alert alert-error" role="alert" aria-live="assertive">{error}</div>}

          <form onSubmit={handleRegister} className="form-stack" aria-busy={loading}>
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                name="fullName"
                autoComplete="name"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </label>

            <label className="field">
              <span>Email Address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </label>

            <label className="field">
              <span>Confirm Password</span>
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Type the password again"
                autoComplete="new-password"
                required
              />
            </label>

            <label className="field">
              <span>Phone</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </label>

            <button type="submit" className="primary-btn shine-btn" disabled={loading}>
              {loading ? <span className="loader-text">Creating account...</span> : 'Create Account'}
            </button>
          </form>

          <p className="switch-link">
            Already have an account? <Link to="/login">Sign in here</Link>
          </p>
        </div>

        <div className="auth-showcase reveal-right">
          <span className="eyebrow">New Customer</span>
          <h1>Build your stylish shopping profile</h1>
          <p>
            Your current backend endpoints are untouched. This is only a frontend visual upgrade.
          </p>
          <div className="timeline-list">
            <span>01 Register</span>
            <span>02 Login</span>
            <span>03 Add to Cart</span>
            <span>04 Place Order</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;