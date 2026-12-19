import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API, { BACKEND_URL } from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Show a message when Google sign-in redirects back with ?error=blocked
  const [error, setError] = useState(() =>
    new URLSearchParams(window.location.search).get('error') === 'blocked'
      ? 'Your account has been blocked. Please contact support.'
      : ''
  );
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  // Visual-only states
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const revealTimer = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(revealTimer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/login', { email, password });
      console.log('Login response:', res.data);

      if (res.data.otpRequired) {
        setOtpEmail(res.data.email);
        setDemoOtp(res.data.demoOtp);
        setOtpStep(true);
        setLoading(false);
        return;
      }

      const token = res.data.token || res.data;
      const role = res.data.role;
      const userEmail = res.data.email;

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('email', userEmail);
      localStorage.setItem('userId', res.data.userId);

      if (role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/shop');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid email or password!');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/verify-admin-otp', { email: otpEmail, otp });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      localStorage.setItem('email', res.data.email);
      localStorage.setItem('userId', res.data.userId);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: '⚡', title: 'Lightning Fast', desc: 'JWT-powered auth flow' },
    { icon: '🔒', title: 'Bank-Grade Security', desc: 'Token-based encryption' },
    { icon: '✨', title: 'Premium Experience', desc: 'Cinematic modern UI' },
  ];

  return (
    <main className="kv-page kv-auth-page kv-login-page" style={{
      backgroundColor: '#050508',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif",
      color: '#f8fafc',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      position: 'relative',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        @keyframes float1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(30px, -40px) rotate(90deg); }
          50% { transform: translate(-20px, -80px) rotate(180deg); }
          75% { transform: translate(40px, -40px) rotate(270deg); }
        }
        @keyframes float2 {
          0%, 100% { transform: translate(0, 0); }
          33% { transform: translate(-50px, -30px); }
          66% { transform: translate(30px, -60px); }
        }
        @keyframes float3 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(5deg); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 107, 0, 0.2); }
          50% { box-shadow: 0 0 40px rgba(255, 107, 0, 0.5), 0 0 80px rgba(255, 107, 0, 0.2); }
        }
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes textShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(40px) scale(0.96); filter: blur(8px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes revealLeft {
          from { opacity: 0; transform: translateX(-60px); filter: blur(8px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(255, 107, 0, 0.2); }
          50% { border-color: rgba(255, 107, 0, 0.5); }
        }
        @keyframes marqueeVertical {
          0% { transform: translateY(0%); }
          100% { transform: translateY(-50%); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          50% { transform: translateX(8px); }
          75% { transform: translateX(-4px); }
        }
        @keyframes successPop {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes inputFocus {
          from { box-shadow: 0 0 0 0 rgba(255, 107, 0, 0); }
          to { box-shadow: 0 0 0 4px rgba(255, 107, 0, 0.1), 0 0 30px rgba(255, 107, 0, 0.05); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); max-height: 0; }
          to { opacity: 1; transform: translateY(0); max-height: 100px; }
        }
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(120px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(120px) rotate(-360deg); }
        }

        .btn-glow-v2 {
          background: linear-gradient(135deg, #ff6b00 0%, #ff3d00 100%);
          box-shadow: 0 4px 20px rgba(255, 107, 0, 0.25);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .btn-glow-v2::before {
          content: '';
          position: absolute;
          top: -50%; left: -50%; width: 200%; height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.4s;
        }
        .btn-glow-v2:hover::before { opacity: 1; }
        .btn-glow-v2:hover {
          box-shadow: 0 12px 40px rgba(255, 107, 0, 0.5);
          transform: translateY(-3px) scale(1.02);
        }
        .btn-glow-v2:active {
          transform: translateY(0) scale(0.98);
        }
        .btn-glow-v2:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none !important;
        }

        .btn-google {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .btn-google::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(66,133,244,0.08), rgba(234,67,53,0.06));
          opacity: 0;
          transition: opacity 0.4s;
        }
        .btn-google:hover::before { opacity: 1; }
        .btn-google:hover {
          border-color: rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.07);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
          color: #fff;
        }
        .btn-google:active {
          transform: translateY(0) scale(0.98);
        }

        .noise-overlay {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 9999; opacity: 0.015;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }

        ::selection {
          background: rgba(255, 107, 0, 0.3);
          color: #fff;
        }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #050508; }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #ff6b00, #ff3d00);
          border-radius: 10px;
        }

        @media (max-width: 1024px) {
          .login-shell { flex-direction: column !important; }
          .login-showcase { display: none !important; }
          .login-form-panel { max-width: 100% !important; }
        }
      `}</style>

      {/* ═══ NOISE ═══ */}
      <div className="noise-overlay" />

      {/* ═══ AMBIENT BACKGROUND ═══ */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '5%', left: '10%',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.07) 0%, transparent 70%)',
          animation: 'float2 18s ease-in-out infinite',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '10%', right: '5%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)',
          animation: 'float2 22s ease-in-out infinite reverse',
          filter: 'blur(90px)',
        }} />
        <div style={{
          position: 'absolute', top: '40%', right: '30%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)',
          animation: 'float1 28s ease-in-out infinite',
          filter: 'blur(70px)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.008) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.008) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px', opacity: 0.6,
        }} />
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '900px', height: '900px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.03) 0%, transparent 60%)',
          filter: 'blur(60px)',
        }} />
      </div>

      {/* ═══ LOGIN SHELL ═══ */}
      <div className="login-shell" style={{
        display: 'flex',
        width: '100%',
        maxWidth: '1200px',
        minHeight: '680px',
        margin: '40px',
        borderRadius: '36px',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 1,
        background: 'rgba(10, 14, 24, 0.5)',
        backdropFilter: 'blur(40px)',
        border: '1px solid rgba(255,255,255,0.04)',
        boxShadow: '0 60px 120px rgba(0,0,0,0.6), 0 0 80px rgba(255,107,0,0.03)',
      }}>

        {/* ═══ LEFT: SHOWCASE ═══ */}
        <div className="login-showcase" style={{
          flex: '1 1 55%',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '70px',
          opacity: heroLoaded ? 1 : 0,
          transform: heroLoaded ? 'translateX(0)' : 'translateX(-40px)',
          transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
        }}>
          <video
            autoPlay loop muted playsInline
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover', opacity: 0.2,
              zIndex: 0,
            }}
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-shoes-on-a-display-counter-41554-large.mp4" type="video/mp4" />
          </video>

          <div style={{
            position: 'absolute', inset: 0, zIndex: 1,
            background: `
              linear-gradient(135deg, rgba(5,5,8,0.9) 0%, rgba(5,5,8,0.6) 50%, rgba(5,5,8,0.85) 100%),
              radial-gradient(ellipse at 30% 70%, rgba(255,107,0,0.1) 0%, transparent 50%)
            `,
          }} />

          <div style={{
            position: 'absolute', right: 0, top: 0, bottom: 0,
            width: '2px', zIndex: 5,
            background: 'linear-gradient(180deg, transparent, rgba(255,107,0,0.3), transparent)',
            backgroundSize: '100% 200%',
            animation: 'gradientShift 4s linear infinite',
          }} />

          <div style={{
            position: 'absolute', top: '15%', right: '15%',
            width: '80px', height: '80px', borderRadius: '20px',
            border: '1px solid rgba(255,107,0,0.15)',
            animation: 'float3 6s ease-in-out infinite',
            zIndex: 2, opacity: 0.4,
            transform: 'rotate(15deg)',
          }} />
          <div style={{
            position: 'absolute', bottom: '20%', right: '25%',
            width: '50px', height: '50px', borderRadius: '50%',
            border: '1px solid rgba(139,92,246,0.15)',
            animation: 'float3 8s ease-in-out infinite reverse',
            zIndex: 2, opacity: 0.3,
          }} />

          <div style={{ position: 'relative', zIndex: 3 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px',
              background: 'rgba(255,107,0,0.1)',
              border: '1px solid rgba(255,107,0,0.2)',
              padding: '8px 20px', borderRadius: '50px',
              marginBottom: '30px',
            }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: '#ff6b00',
                animation: 'glowPulse 2s ease-in-out infinite',
              }} />
              <span style={{
                fontSize: '11px', fontWeight: '800', color: '#ff6b00',
                textTransform: 'uppercase', letterSpacing: '2px',
              }}>Premium Access Portal</span>
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              marginBottom: '28px',
            }}>
              <div style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                width: '56px', height: '56px', borderRadius: '18px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 12px 30px rgba(255,107,0,0.3)',
                animation: 'glowPulse 3s ease-in-out infinite',
              }}>
                <span style={{
                  fontSize: '28px', color: '#fff', fontWeight: '900',
                  fontStyle: 'italic', fontFamily: "'Space Grotesk', sans-serif",
                }}>K</span>
              </div>
              <div>
                <h1 style={{
                  fontSize: '42px', fontWeight: '900', letterSpacing: '-1.5px',
                  margin: 0, fontFamily: "'Space Grotesk', sans-serif",
                  lineHeight: 1,
                }}>
                  <span style={{ color: '#fff' }}>Kick</span>
                  <span style={{
                    background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>Vault</span>
                </h1>
                <span style={{
                  fontSize: '10px', color: '#64748b', fontWeight: '700',
                  textTransform: 'uppercase', letterSpacing: '3px',
                }}>PREMIUM SNEAKER MATRIX</span>
              </div>
            </div>

            <p style={{
              color: '#94a3b8', fontSize: '16px', lineHeight: 1.7,
              maxWidth: '420px', fontWeight: '400', marginBottom: '40px',
            }}>
              Browse exclusive drops, manage your vault, and place orders
              with our award-winning secure platform.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {features.map((feat, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '18px 22px',
                  borderRadius: '18px',
                  background: activeFeature === i
                    ? 'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,61,0,0.04))'
                    : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${activeFeature === i
                    ? 'rgba(255,107,0,0.2)' : 'rgba(255,255,255,0.04)'}`,
                  transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                  transform: activeFeature === i ? 'translateX(8px)' : 'none',
                }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '14px',
                    background: activeFeature === i
                      ? 'linear-gradient(135deg, #ff6b00, #ff3d00)'
                      : 'rgba(255,255,255,0.04)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '20px', flexShrink: 0,
                    transition: 'all 0.6s ease',
                    boxShadow: activeFeature === i
                      ? '0 8px 20px rgba(255,107,0,0.3)' : 'none',
                  }}>{feat.icon}</div>
                  <div>
                    <strong style={{
                      fontSize: '14px', fontWeight: '800', color: '#fff',
                      display: 'block', marginBottom: '2px',
                    }}>{feat.title}</strong>
                    <span style={{
                      fontSize: '12px', color: '#64748b', fontWeight: '500',
                    }}>{feat.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              display: 'flex', gap: '20px', marginTop: '40px',
              paddingTop: '28px',
              borderTop: '1px solid rgba(255,255,255,0.04)',
            }}>
              {[
                { num: '50K+', label: 'Users' },
                { num: '100%', label: 'Secure' },
                { num: '24/7', label: 'Support' },
              ].map((badge, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <strong style={{
                    fontSize: '20px', fontWeight: '900', color: '#fff',
                    display: 'block',
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}>{badge.num}</strong>
                  <span style={{
                    fontSize: '10px', color: '#64748b', fontWeight: '700',
                    textTransform: 'uppercase', letterSpacing: '1px',
                  }}>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══ RIGHT: LOGIN FORM ═══ */}
        <div className="login-form-panel" style={{
          flex: '1 1 45%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 55px',
          position: 'relative',
          background: 'rgba(8, 11, 20, 0.6)',
          opacity: heroLoaded ? 1 : 0,
          transform: heroLoaded ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s',
        }}>
          {/* Decorative corner accents */}
          <div style={{
            position: 'absolute', top: '30px', right: '30px',
            width: '60px', height: '60px',
            borderTop: '2px solid rgba(255,107,0,0.2)',
            borderRight: '2px solid rgba(255,107,0,0.2)',
            borderRadius: '0 16px 0 0',
            opacity: 0.5,
          }} />
          <div style={{
            position: 'absolute', bottom: '30px', left: '30px',
            width: '60px', height: '60px',
            borderBottom: '2px solid rgba(255,107,0,0.1)',
            borderLeft: '2px solid rgba(255,107,0,0.1)',
            borderRadius: '0 0 0 16px',
            opacity: 0.3,
          }} />

          {/* Icon */}
          <div style={{
            width: '64px', height: '64px', borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(255,107,0,0.15), rgba(255,61,0,0.05))',
            border: '1px solid rgba(255,107,0,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', marginBottom: '28px',
          }}>
            {otpStep ? '🔐' : '🛍️'}
          </div>

          {/* Title */}
          <h2 style={{
            fontSize: '32px', fontWeight: '900', margin: '0 0 8px 0',
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: '-1px', color: '#fff',
          }}>
            {otpStep ? (
              <>Verify <span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Identity</span></>
            ) : (
              <>Welcome <span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Back</span></>
            )}
          </h2>

          <p style={{
            fontSize: '14px', color: '#64748b', fontWeight: '500',
            margin: '0 0 32px 0', lineHeight: 1.5,
          }}>
            {otpStep
              ? `Enter the OTP code sent to ${otpEmail}`
              : 'Sign in to continue to your vault account.'
            }
          </p>

          {/* Error Alert */}
          {error && (
            <div role="alert" aria-live="assertive" style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171',
              padding: '14px 20px', borderRadius: '16px',
              fontSize: '14px', fontWeight: '700',
              marginBottom: '24px',
              display: 'flex', alignItems: 'center', gap: '10px',
              animation: 'shake 0.5s ease, slideDown 0.3s ease',
            }}>
              <span style={{ fontSize: '18px' }}>⚠️</span>
              {error}
            </div>
          )}

          {/* ═══ FORMS ═══ */}
          {!otpStep ? (
            <form onSubmit={handleLogin} aria-busy={loading} style={{
              display: 'flex', flexDirection: 'column', gap: '22px',
            }}>
              {/* Email Field */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{
                  fontSize: '13px', color: '#94a3b8', fontWeight: '700',
                  textTransform: 'uppercase', letterSpacing: '1px',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  <span style={{ fontSize: '14px' }}>✉️</span>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="name@example.com"
                    required
                    style={{
                      width: '100%',
                      padding: '18px 20px',
                      borderRadius: '16px',
                      background: focusedField === 'email'
                        ? 'rgba(255,107,0,0.03)' : 'rgba(255,255,255,0.02)',
                      border: focusedField === 'email'
                        ? '1.5px solid rgba(255,107,0,0.4)'
                        : '1px solid rgba(255,255,255,0.06)',
                      color: '#fff',
                      fontSize: '15px',
                      fontWeight: '500',
                      outline: 'none',
                      fontFamily: 'inherit',
                      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: focusedField === 'email'
                        ? '0 0 0 4px rgba(255,107,0,0.08), 0 0 30px rgba(255,107,0,0.05)'
                        : 'none',
                    }}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{
                  fontSize: '13px', color: '#94a3b8', fontWeight: '700',
                  textTransform: 'uppercase', letterSpacing: '1px',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  <span style={{ fontSize: '14px' }}>🔑</span>
                  Password
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    padding: '18px 20px',
                    borderRadius: '16px',
                    background: focusedField === 'password'
                      ? 'rgba(255,107,0,0.03)' : 'rgba(255,255,255,0.02)',
                    border: focusedField === 'password'
                      ? '1.5px solid rgba(255,107,0,0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                    color: '#fff',
                    fontSize: '15px',
                    fontWeight: '500',
                    outline: 'none',
                    fontFamily: 'inherit',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: focusedField === 'password'
                      ? '0 0 0 4px rgba(255,107,0,0.08), 0 0 30px rgba(255,107,0,0.05)'
                      : 'none',
                  }}
                />
              </div>

              {/* Forgot Password */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Link to="/forgot-password" style={{
                  color: '#ff6b00', fontSize: '13px', fontWeight: '700',
                  textDecoration: 'none', transition: 'all 0.3s',
                }}
                  onMouseOver={e => e.currentTarget.style.color = '#ff8533'}
                  onMouseOut={e => e.currentTarget.style.color = '#ff6b00'}
                >Forgot Password?</Link>
              </div>

              {/* Submit Button */}
              <button type="submit" className="btn-glow-v2" disabled={loading} style={{
                color: '#fff', border: 'none',
                padding: '18px', borderRadius: '18px',
                fontWeight: '800', fontSize: '16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '10px',
                letterSpacing: '0.5px',
                marginTop: '8px',
              }}>
                {loading ? (
                  <>
                    <div style={{
                      width: '20px', height: '20px',
                      border: '2.5px solid rgba(255,255,255,0.2)',
                      borderTop: '2.5px solid #fff',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Signing in...
                  </>
                ) : (
                  <>Sign In →</>
                )}
              </button>
            </form>
          ) : (
            /* ═══ OTP FORM ═══ */
            <form onSubmit={handleVerifyOtp} aria-busy={loading} style={{
              display: 'flex', flexDirection: 'column', gap: '22px',
            }}>
              {demoOtp && (
                <div style={{
                  background: 'rgba(74,222,128,0.08)',
                  border: '1px solid rgba(74,222,128,0.2)',
                  color: '#4ade80',
                  padding: '16px 20px', borderRadius: '16px',
                  fontSize: '14px', fontWeight: '700',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  animation: 'slideDown 0.4s ease',
                }}>
                  <span style={{ fontSize: '20px', animation: 'successPop 0.5s ease' }}>🔑</span>
                  <div>
                    <span style={{ display: 'block', fontSize: '12px', opacity: 0.8, marginBottom: '2px' }}>
                      Demo OTP Code
                    </span>
                    <strong style={{
                      fontSize: '24px',
                      fontFamily: "'Space Grotesk', monospace",
                      letterSpacing: '4px',
                    }}>{demoOtp}</strong>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{
                  fontSize: '13px', color: '#94a3b8', fontWeight: '700',
                  textTransform: 'uppercase', letterSpacing: '1px',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  <span style={{ fontSize: '14px' }}>🔐</span>
                  Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  onFocus={() => setFocusedField('otp')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  required
                  style={{
                    width: '100%',
                    padding: '20px',
                    borderRadius: '16px',
                    background: focusedField === 'otp'
                      ? 'rgba(255,107,0,0.03)' : 'rgba(255,255,255,0.02)',
                    border: focusedField === 'otp'
                      ? '1.5px solid rgba(255,107,0,0.4)'
                      : '1px solid rgba(255,255,255,0.06)',
                    color: '#fff',
                    fontSize: '24px',
                    fontWeight: '800',
                    fontFamily: "'Space Grotesk', monospace",
                    letterSpacing: '8px',
                    textAlign: 'center',
                    outline: 'none',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: focusedField === 'otp'
                      ? '0 0 0 4px rgba(255,107,0,0.08), 0 0 30px rgba(255,107,0,0.05)'
                      : 'none',
                  }}
                />
              </div>

              <button type="submit" className="btn-glow-v2" disabled={loading} style={{
                color: '#fff', border: 'none',
                padding: '18px', borderRadius: '18px',
                fontWeight: '800', fontSize: '16px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '10px',
                letterSpacing: '0.5px',
                marginTop: '8px',
              }}>
                {loading ? (
                  <>
                    <div style={{
                      width: '20px', height: '20px',
                      border: '2.5px solid rgba(255,255,255,0.2)',
                      borderTop: '2.5px solid #fff',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    Verifying...
                  </>
                ) : (
                  <>Verify OTP →</>
                )}
              </button>

              <button
                type="button"
                onClick={() => { setOtpStep(false); setError(''); }}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  color: '#94a3b8',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '14px', borderRadius: '14px',
                  fontWeight: '700', fontSize: '14px',
                  cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 0.3s',
                }}
                onMouseOver={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.color = '#94a3b8';
                }}
              >← Back to Login</button>
            </form>
          )}

          {/* ═══ DIVIDER + GOOGLE BUTTON ═══ */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '16px',
            margin: '28px 0 20px 0',
          }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.05)' }} />
            <span style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.05)' }} />
          </div>

          {/* Google Login Button */}
          <button
            type="button"
            className="btn-google"
            onClick={() => window.location.href = `${BACKEND_URL}/oauth2/authorization/google`}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '16px',
              fontWeight: '700',
              fontSize: '15px',
              cursor: 'pointer',
              fontFamily: 'inherit',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              letterSpacing: '0.3px',
              marginBottom: '8px',
            }}
          >
            {/* Google SVG Icon */}
            <svg width="20" height="20" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            Continue with Google
          </button>

          {/* Register Link */}
          <p style={{
            textAlign: 'center', margin: '20px 0 0 0',
            fontSize: '14px', color: '#64748b', fontWeight: '500',
          }}>
            Don't have an account?{' '}
            <Link to="/register" style={{
              color: '#ff6b00', fontWeight: '800',
              textDecoration: 'none', transition: 'all 0.3s',
              borderBottom: '2px solid transparent',
            }}
              onMouseOver={e => {
                e.currentTarget.style.color = '#ff8533';
                e.currentTarget.style.borderBottomColor = '#ff8533';
              }}
              onMouseOut={e => {
                e.currentTarget.style.color = '#ff6b00';
                e.currentTarget.style.borderBottomColor = 'transparent';
              }}
            >Create Account →</Link>
          </p>

          {/* Bottom Security Badge */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '8px', marginTop: '28px',
            padding: '12px 20px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.03)',
          }}>
            <span style={{ fontSize: '14px' }}>🛡️</span>
            <span style={{
              fontSize: '11px', color: '#475569', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '1px',
            }}>256-bit SSL Encrypted Connection</span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Login;