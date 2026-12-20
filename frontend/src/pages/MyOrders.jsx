import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const STATUS_STEPS = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

const STATUS_LABELS = {
  PENDING: { title: 'Order Placed', desc: 'Your order has been received', icon: '📝' },
  CONFIRMED: { title: 'Order Confirmed', desc: 'Stock verified and order confirmed', icon: '🔍' },
  SHIPPED: { title: 'Shipped', desc: 'Your order is on the way', icon: '🚚' },
  DELIVERED: { title: 'Delivered', desc: 'Order successfully delivered', icon: '✅' },
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelMsg, setCancelMsg] = useState('');
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  // Visual-only states
  const [scrollY, setScrollY] = useState(0);
  const [visibleOrders, setVisibleOrders] = useState(new Set());
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [activeStat, setActiveStat] = useState(0);
  const orderRefs = useRef([]);


  // Intersection Observer for order card animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleOrders((prev) => new Set([...prev, entry.target.dataset.index]));
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    orderRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [orders]);

  // Stat rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStat((prev) => (prev + 1) % 4);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get(`/orders/user/${userId}`);
      // The API already returns newest orders first.
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchOrders();
    setHeroLoaded(true);

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchOrders]);

  const cancelOrder = async (orderId) => {
    if (!window.confirm(`Cancel order #${orderId}?`)) return;
    setCancellingId(orderId);
    try {
      const res = await API.put(`/orders/${orderId}/cancel`);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: res.data.status } : o));
      setCancelMsg(`Order #${orderId} was cancelled.`);
    } catch (err) {
      setCancelMsg(err.response?.data?.message || `Could not cancel order #${orderId}.`);
    } finally {
      setCancellingId(null);
      setTimeout(() => setCancelMsg(''), 3500);
    }
  };

  const getStepIndex = (status) => {
    if (status === 'CANCELLED') return -1;
    return STATUS_STEPS.indexOf(status);
  };

  // Stats calculations (visual only)
  const totalSpent = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const activeCount = orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;

  return (
    <main className="kv-page kv-orders-page" style={{
      backgroundColor: '#050508',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif",
      color: '#f8fafc',
      overflowX: 'hidden',
      position: 'relative',
    }}>
      {cancelMsg && (
        <div role="status" style={{
          position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 1000, padding: '12px 20px', borderRadius: '12px',
          background: '#111827', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.12)',
          fontWeight: '600', boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
        }}>{cancelMsg}</div>
      )}
      {/* ═══════════════════════════════════════════════════════════ */}
      {/*  MASSIVE CSS ENGINE — ANIMATIONS & LUXURY STYLES          */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        /* ═══ REVEAL ANIMATIONS ═══ */
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(60px) scale(0.95); filter: blur(10px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes revealScale {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }

        /* ═══ FLOATING ═══ */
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

        /* ═══ GLOW ═══ */
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 107, 0, 0.2); }
          50% { box-shadow: 0 0 40px rgba(255, 107, 0, 0.5), 0 0 80px rgba(255, 107, 0, 0.2); }
        }

        /* ═══ GRADIENT SHIFT ═══ */
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* ═══ TEXT SHIMMER ═══ */
        @keyframes textShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        /* ═══ SPIN LOADER ═══ */
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* ═══ STEP PULSE ═══ */
        @keyframes stepPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.3); }
          50% { box-shadow: 0 0 0 12px rgba(74, 222, 128, 0); }
        }

        /* ═══ PROGRESS FILL ═══ */
        @keyframes progressFill {
          from { width: 0%; }
          to { width: var(--progress-width, 0%); }
        }

        /* ═══ CARD STYLES ═══ */
        .ultra-order-card {
          background: rgba(15, 20, 35, 0.6);
          backdrop-filter: blur(40px);
          border-radius: 28px;
          border: 1px solid rgba(255, 255, 255, 0.04);
          transition: all 0.7s cubic-bezier(0.16, 1, 0.3, 1);
          overflow: hidden;
          position: relative;
        }
        .ultra-order-card::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 28px;
          padding: 1px;
          background: linear-gradient(135deg, transparent 40%, rgba(255,107,0,0.3) 50%, transparent 60%);
          background-size: 400% 400%;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.5s ease;
        }
        .ultra-order-card:hover::before {
          opacity: 1;
          animation: gradientShift 3s ease infinite;
        }
        .ultra-order-card:hover {
          box-shadow: 0 40px 80px rgba(0, 0, 0, 0.4), 0 0 40px rgba(255, 107, 0, 0.05);
        }

        /* ═══ BUTTON GLOW ═══ */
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

        /* ═══ GLASS MORPHISM ═══ */
        .glass-premium {
          background: rgba(255,255,255,0.02);
          backdrop-filter: blur(40px);
          border: 1px solid rgba(255,255,255,0.05);
        }

        /* ═══ TRACKING STEP ═══ */
        .tracking-step-ultra {
          display: flex;
          gap: 18px;
          padding: 16px 0;
          position: relative;
          transition: all 0.4s ease;
        }
        .tracking-step-ultra:not(:last-child)::after {
          content: '';
          position: absolute;
          left: 20px;
          top: 52px;
          bottom: -4px;
          width: 2px;
          background: rgba(255,255,255,0.06);
        }
        .tracking-step-ultra.done:not(:last-child)::after {
          background: linear-gradient(180deg, #4ade80, rgba(74,222,128,0.3));
        }
        .tracking-dot-ultra {
          width: 42px; height: 42px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 14px;
          flex-shrink: 0;
          transition: all 0.4s ease;
          position: relative;
          z-index: 1;
        }
        .tracking-dot-ultra.done {
          background: linear-gradient(135deg, #4ade80, #22c55e);
          color: #000;
          box-shadow: 0 8px 20px rgba(74, 222, 128, 0.3);
          animation: stepPulse 2s ease-in-out infinite;
        }
        .tracking-dot-ultra.pending {
          background: rgba(255,255,255,0.04);
          border: 2px solid rgba(255,255,255,0.1);
          color: #64748b;
        }
        .tracking-dot-ultra.current {
          background: linear-gradient(135deg, #ff6b00, #ff3d00);
          color: #fff;
          box-shadow: 0 8px 20px rgba(255, 107, 0, 0.3);
          animation: glowPulse 2s ease-in-out infinite;
        }

        /* ═══ SCROLLBAR ═══ */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #050508; }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #ff6b00, #ff3d00);
          border-radius: 10px;
        }

        /* ═══ SELECTION ═══ */
        ::selection {
          background: rgba(255, 107, 0, 0.3);
          color: #fff;
        }

        /* ═══ NOISE OVERLAY ═══ */
        .noise-overlay {
          position: fixed; inset: 0;
          pointer-events: none; z-index: 9999; opacity: 0.015;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }

        /* ═══ STATUS BADGES ═══ */
        .status-ultra {
          padding: 7px 16px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .status-ultra.pending {
          background: rgba(251, 191, 36, 0.08);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.15);
        }
        .status-ultra.confirmed {
          background: rgba(59, 130, 246, 0.08);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.15);
        }
        .status-ultra.shipped {
          background: rgba(139, 92, 246, 0.08);
          color: #a78bfa;
          border: 1px solid rgba(139, 92, 246, 0.15);
        }
        .status-ultra.delivered {
          background: rgba(74, 222, 128, 0.08);
          color: #4ade80;
          border: 1px solid rgba(74, 222, 128, 0.15);
        }
        .status-ultra.cancelled {
          background: rgba(239, 68, 68, 0.08);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.15);
        }

        /* ═══ RESPONSIVE ═══ */
        @media (max-width: 768px) {
          .hero-title-orders { font-size: 32px !important; }
          .order-body-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>

      {/* ═══ NOISE TEXTURE ═══ */}
      <div className="noise-overlay" />

      {/* ═══ AMBIENT BACKGROUND ═══ */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '8%', left: '3%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.06) 0%, transparent 70%)',
          animation: 'float2 20s ease-in-out infinite',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '15%', right: '8%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)',
          animation: 'float2 25s ease-in-out infinite reverse',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          width: '350px', height: '350px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(74,222,128,0.03) 0%, transparent 70%)',
          animation: 'float1 30s ease-in-out infinite',
          filter: 'blur(70px)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px', opacity: 0.4,
        }} />
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/*  🧭 ULTRA PREMIUM NAVBAR                   */}
      {/* ═══════════════════════════════════════════ */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrollY > 50 ? 'rgba(5, 5, 8, 0.9)' : 'rgba(5, 5, 8, 0.5)',
        backdropFilter: 'blur(30px)',
        borderBottom: `1px solid rgba(255,255,255,${scrollY > 50 ? '0.06' : '0.02'})`,
        padding: '0 60px', height: '80px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        transition: 'all 0.5s ease',
      }}>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
          onClick={() => navigate('/shop')}
        >
          <div style={{
            background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
            width: '48px', height: '48px', borderRadius: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 25px rgba(255,107,0,0.3)',
            animation: 'glowPulse 3s ease-in-out infinite',
          }}>
            <span style={{
              fontSize: '24px', color: '#fff', fontWeight: '900',
              fontStyle: 'italic', fontFamily: "'Space Grotesk', sans-serif"
            }}>K</span>
          </div>
          <div>
            <h1 style={{
              fontSize: '26px', fontWeight: '900', letterSpacing: '-0.5px',
              margin: 0, color: '#fff', fontFamily: "'Space Grotesk', sans-serif",
            }}>
              Kick<span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Vault</span>
            </h1>
            <span style={{
              fontSize: '9px', color: '#64748b', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '3px',
              display: 'block', marginTop: '1px',
            }}>ORDER TRACKING</span>
          </div>
        </div>

        <button onClick={() => navigate('/shop')} style={{
          background: 'rgba(255,255,255,0.04)', color: '#fff',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '12px 28px', borderRadius: '14px',
          fontWeight: '700', cursor: 'pointer', fontSize: '14px',
          fontFamily: 'inherit', transition: 'all 0.3s',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}
          onMouseOver={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
            e.currentTarget.style.transform = 'none';
          }}
        >
          <span style={{ fontSize: '16px' }}>←</span> Back to Shop
        </button>
      </nav>

      {/* ═══════════════════════════════════════════ */}
      {/*  🎬 HERO SECTION WITH VIDEO                 */}
      {/* ═══════════════════════════════════════════ */}
      <section className="kv-orders-hero" style={{
        position: 'relative', height: '380px',
        margin: '20px 40px', borderRadius: '36px',
        overflow: 'hidden', display: 'flex', alignItems: 'center',
        zIndex: 1,
      }}>
        <video
          autoPlay loop muted playsInline
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover', zIndex: 1, opacity: 0.3,
            transform: `scale(${1 + scrollY * 0.0003})`,
            transition: 'opacity 2s ease',
          }}
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-warehouse-with-boxes-of-shipping-41551-large.mp4" type="video/mp4" />
        </video>

        <div style={{
          position: 'absolute', inset: 0, zIndex: 2,
          background: `
            linear-gradient(135deg, rgba(5,5,8,0.97) 0%, rgba(5,5,8,0.6) 50%, rgba(5,5,8,0.4) 100%),
            radial-gradient(ellipse at 20% 50%, rgba(255,107,0,0.08) 0%, transparent 50%)
          `,
        }} />

        <div style={{
          position: 'absolute', bottom: 0, left: 0, zIndex: 5,
          width: '100%', height: '2px',
          background: 'linear-gradient(90deg, transparent, #ff6b00, transparent)',
          backgroundSize: '200% 100%',
          animation: 'gradientShift 4s linear infinite',
        }} />

        <div style={{
          padding: '40px 70px', zIndex: 3,
          opacity: heroLoaded ? 1 : 0,
          transform: heroLoaded ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            background: 'rgba(255,107,0,0.1)', border: '1px solid rgba(255,107,0,0.2)',
            padding: '8px 20px', borderRadius: '50px', marginBottom: '24px',
          }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80',
              animation: 'glowPulse 2s ease-in-out infinite',
            }} />
            <span style={{
              fontSize: '12px', fontWeight: '800', color: '#4ade80',
              textTransform: 'uppercase', letterSpacing: '2px',
            }}>Order Status Updates</span>
          </div>

          <h2 className="hero-title-orders" style={{
            fontSize: '52px', margin: '0 0 16px 0',
            fontWeight: '900', lineHeight: 1.05, letterSpacing: '-2px',
            fontFamily: "'Space Grotesk', sans-serif",
          }}>
            <span style={{ color: '#fff' }}>Your </span>
            <span style={{
              background: 'linear-gradient(135deg, #ff6b00 0%, #ff3d00 40%, #ff8533 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              animation: 'textShimmer 4s linear infinite',
            }}>Allocations</span>
            <br />
            <span style={{ color: '#94a3b8', fontWeight: '300', fontStyle: 'italic', fontSize: '38px' }}>
              Orders & Updates.
            </span>
          </h2>

          <p style={{
            color: '#64748b', fontSize: '16px', lineHeight: 1.7,
            maxWidth: '480px', fontWeight: '400', margin: 0,
          }}>
            Review the latest order status, check your items, and follow each step of the delivery journey.
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  📊 STATS CARDS                             */}
      {/* ═══════════════════════════════════════════ */}
      <section className="stats-grid" style={{
        maxWidth: '1400px', margin: '30px auto',
        padding: '0 40px',
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px', position: 'relative', zIndex: 1,
      }}>
        {[
          { icon: '📦', label: 'Total Orders', value: orders.length, color: '#ff6b00' },
          { icon: '💰', label: 'Total Spent', value: `Rs. ${totalSpent.toLocaleString()}`, color: '#4ade80' },
          { icon: '✅', label: 'Delivered', value: deliveredCount, color: '#60a5fa' },
          { icon: '🚀', label: 'In Transit', value: activeCount, color: '#a78bfa' },
        ].map((stat, i) => (
          <div key={i} style={{
            padding: '28px',
            borderRadius: '24px',
            background: activeStat === i
              ? 'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,61,0,0.04))'
              : 'rgba(255,255,255,0.02)',
            border: `1px solid ${activeStat === i ? 'rgba(255,107,0,0.2)' : 'rgba(255,255,255,0.04)'}`,
            backdropFilter: 'blur(20px)',
            transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: activeStat === i ? 'translateY(-4px)' : 'none',
          }}>
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '14px' }}>{stat.icon}</span>
            <strong style={{
              fontSize: '32px', fontWeight: '900', color: stat.color,
              display: 'block', marginBottom: '6px',
              fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-1px',
            }}>{stat.value}</strong>
            <span style={{
              fontSize: '12px', color: '#64748b', fontWeight: '600',
              textTransform: 'uppercase', letterSpacing: '1.5px',
            }}>{stat.label}</span>
          </div>
        ))}
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  📦 ORDERS LIST                              */}
      {/* ═══════════════════════════════════════════ */}
      <section style={{
        maxWidth: '1400px', margin: '0 auto',
        padding: '20px 40px 80px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Section Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-end', marginBottom: '36px',
        }}>
          <div>
            <span style={{
              fontSize: '12px', color: '#ff6b00', fontWeight: '800',
              textTransform: 'uppercase', letterSpacing: '3px',
              display: 'block', marginBottom: '10px',
            }}>ORDER HISTORY</span>
            <h2 style={{
              fontSize: '36px', fontWeight: '900', letterSpacing: '-1.5px',
              margin: 0, color: '#fff',
              fontFamily: "'Space Grotesk', sans-serif",
            }}>
              All <span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Orders</span>
            </h2>
          </div>
          <span style={{
            fontSize: '14px', color: '#64748b', fontWeight: '600',
          }}>
            {orders.length} allocation{orders.length !== 1 ? 's' : ''} found
          </span>
        </div>

        {loading ? (
          <div role="status" aria-live="polite" style={{
            textAlign: 'center', padding: '120px 0',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: '24px',
          }}>
            <div style={{
              width: '50px', height: '50px',
              border: '3px solid rgba(255,255,255,0.05)',
              borderTop: '3px solid #ff6b00',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }} />
            <span style={{
              fontSize: '14px', color: '#64748b', fontWeight: '700',
              letterSpacing: '3px', textTransform: 'uppercase',
            }}>LOADING ORDER HISTORY...</span>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '120px 0', color: '#64748b',
            background: 'rgba(255,255,255,0.01)', borderRadius: '28px',
            border: '1px solid rgba(255,255,255,0.04)',
          }}>
            <span style={{ fontSize: '60px', display: 'block', marginBottom: '20px' }}>📭</span>
            <h3 style={{
              fontSize: '22px', fontWeight: '800', color: '#fff',
              margin: '0 0 10px 0',
              fontFamily: "'Space Grotesk', sans-serif",
            }}>No Orders Yet</h3>
            <p style={{ fontSize: '15px', margin: '0 0 30px 0' }}>
              Start exploring the vault and claim your first allocation.
            </p>
            <button onClick={() => navigate('/shop')} className="btn-glow-v2" style={{
              color: '#fff', border: 'none', padding: '16px 36px',
              borderRadius: '16px', fontWeight: '800', fontSize: '15px',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>Explore Vault →</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {orders.map((order, index) => {
              const currentStep = getStepIndex(order.status);
              const isOpen = expanded === order.id;
              const isVisible = visibleOrders.has(String(index));

              return (
                <div
                  key={order.id}
                  ref={el => orderRefs.current[index] = el}
                  data-index={index}
                  className="ultra-order-card"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible
                      ? 'translateY(0) scale(1)'
                      : 'translateY(60px) scale(0.95)',
                    transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(index * 0.1, 0.5)}s`,
                  }}
                >
                  {/* ═══ ORDER HEADER ═══ */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    aria-controls={'order-details-' + order.id}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpanded(isOpen ? null : order.id);
                      }
                    }}
                    onClick={() => setExpanded(isOpen ? null : order.id)}
                    style={{
                      padding: '28px 32px',
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', cursor: 'pointer',
                      transition: 'background 0.3s',
                    }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      {/* Order icon */}
                      <div style={{
                        width: '56px', height: '56px', borderRadius: '18px',
                        background: 'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,61,0,0.05))',
                        border: '1px solid rgba(255,107,0,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '24px',
                      }}>📦</div>

                      <div>
                        <span style={{
                          fontSize: '12px', color: '#ff6b00', fontWeight: '800',
                          textTransform: 'uppercase', letterSpacing: '2px',
                          display: 'block', marginBottom: '4px',
                        }}>ORDER #{order.id}</span>
                        <span style={{
                          fontSize: '14px', color: '#64748b', fontWeight: '500',
                        }}>{new Date(order.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <span className={`status-ultra ${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                      <strong style={{
                        fontSize: '22px', fontWeight: '900', color: '#fff',
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}>Rs. {Number(order.totalAmount).toLocaleString()}</strong>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '12px',
                        background: isOpen ? 'rgba(255,107,0,0.1)' : 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.4s ease',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}>
                        <span style={{ fontSize: '14px', color: isOpen ? '#ff6b00' : '#64748b' }}>▼</span>
                      </div>
                    </div>
                  </div>

                  {/* ═══ ORDER EXPANDED BODY ═══ */}
                  {isOpen && (
                    <div
                      id={'order-details-' + order.id}
                      className="kv-order-details"
                      role="region"
                      aria-label={"Details for order " + order.id}
                      style={{
                      borderTop: '1px solid rgba(255,255,255,0.04)',
                      animation: 'revealUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}>
                      <div className="order-body-grid" style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr',
                        gap: '0',
                      }}>
                        {/* ═══ LEFT: ORDER ITEMS ═══ */}
                        <div style={{
                          padding: '32px',
                          borderRight: '1px solid rgba(255,255,255,0.04)',
                        }}>
                          <span style={{
                            fontSize: '12px', color: '#ff6b00', fontWeight: '800',
                            textTransform: 'uppercase', letterSpacing: '2px',
                            display: 'block', marginBottom: '20px',
                          }}>📋 Order Items</span>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {order.orderItems.map((item) => (
                              <div key={item.id} style={{
                                display: 'flex', justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '16px 20px',
                                borderRadius: '16px',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.03)',
                                transition: 'all 0.3s',
                              }}
                                onMouseOver={e => {
                                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                }}
                                onMouseOut={e => {
                                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.03)';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                  <div style={{
                                    width: '40px', height: '40px', borderRadius: '12px',
                                    background: 'rgba(255,107,0,0.08)',
                                    border: '1px solid rgba(255,107,0,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '16px',
                                  }}>👟</div>
                                  <div>
                                    <strong style={{
                                      color: '#fff', fontSize: '14px', fontWeight: '700',
                                      display: 'block',
                                    }}>{item.productName || item.product?.name || 'Product'}</strong>
                                    <span style={{
                                      fontSize: '12px', color: '#64748b', fontWeight: '500',
                                    }}>
                                      Qty: {item.quantity}
                                      {item.selectedSize ? ` · Size: ${item.selectedSize}` : ''}
                                    </span>
                                  </div>
                                </div>
                                <strong style={{
                                  color: '#fff', fontSize: '15px', fontWeight: '800',
                                  fontFamily: "'Space Grotesk', sans-serif",
                                }}>Rs. {Number(item.unitPrice * item.quantity).toLocaleString()}</strong>
                              </div>
                            ))}
                          </div>

                          <div style={{
                            height: '1px', background: 'rgba(255,255,255,0.05)',
                            margin: '24px 0',
                          }} />

                          {/* Shipping Address */}
                          <div style={{
                            background: 'rgba(255,255,255,0.02)',
                            padding: '18px 20px', borderRadius: '16px',
                            border: '1px solid rgba(255,255,255,0.03)',
                            marginBottom: '20px',
                          }}>
                            <span style={{
                              fontSize: '11px', color: '#64748b', fontWeight: '700',
                              textTransform: 'uppercase', letterSpacing: '1.5px',
                              display: 'block', marginBottom: '8px',
                            }}>📍 Shipping Address</span>
                            <p style={{
                              color: '#94a3b8', fontSize: '14px',
                              margin: 0, lineHeight: 1.6, fontWeight: '500',
                            }}>{order.shippingAddress}</p>
                          </div>

                          {/* Total */}
                          <div style={{
                            display: 'flex', justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '20px 24px',
                            borderRadius: '18px',
                            background: 'linear-gradient(135deg, rgba(255,107,0,0.08), rgba(255,61,0,0.03))',
                            border: '1px solid rgba(255,107,0,0.15)',
                          }}>
                            <span style={{
                              fontSize: '14px', color: '#94a3b8', fontWeight: '700',
                              textTransform: 'uppercase', letterSpacing: '1px',
                            }}>Total Paid</span>
                            <strong style={{
                              fontSize: '28px', fontWeight: '900', color: '#ff6b00',
                              fontFamily: "'Space Grotesk', sans-serif",
                            }}>Rs. {Number(order.totalAmount).toLocaleString()}</strong>
                          </div>
                        </div>

                        {/* ═══ RIGHT: TRACKING STATUS ═══ */}
                        <div style={{ padding: '32px' }}>
                          <span style={{
                            fontSize: '12px', color: '#ff6b00', fontWeight: '800',
                            textTransform: 'uppercase', letterSpacing: '2px',
                            display: 'block', marginBottom: '20px',
                          }}>📡 Tracking Status</span>

                          {order.status === 'CANCELLED' ? (
                            <div style={{
                              padding: '40px 30px', borderRadius: '20px',
                              background: 'rgba(239,68,68,0.06)',
                              border: '1px solid rgba(239,68,68,0.15)',
                              textAlign: 'center',
                            }}>
                              <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>❌</span>
                              <h4 style={{
                                fontSize: '18px', fontWeight: '800', color: '#f87171',
                                margin: '0 0 8px 0',
                                fontFamily: "'Space Grotesk', sans-serif",
                              }}>Order Cancelled</h4>
                              <p style={{
                                fontSize: '14px', color: '#64748b', margin: 0,
                              }}>This allocation has been terminated.</p>
                            </div>
                          ) : (
                            <>
                              {/* Progress Bar */}
                              <div
                                role="progressbar"
                                aria-label="Order progress"
                                aria-valuemin={0}
                                aria-valuemax={STATUS_STEPS.length}
                                aria-valuenow={currentStep + 1}
                                style={{
                                background: 'rgba(255,255,255,0.04)',
                                borderRadius: '10px',
                                height: '8px',
                                marginBottom: '32px',
                                overflow: 'hidden',
                              }}>
                                <div style={{
                                  height: '100%',
                                  borderRadius: '10px',
                                  background: 'linear-gradient(90deg, #4ade80, #22c55e)',
                                  width: `${((currentStep + 1) / STATUS_STEPS.length) * 100}%`,
                                  transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
                                  boxShadow: '0 0 20px rgba(74,222,128,0.3)',
                                }} />
                              </div>

                              {/* Steps */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                {STATUS_STEPS.map((step, idx) => {
                                  const info = STATUS_LABELS[step];
                                  const done = idx <= currentStep;
                                  const isCurrent = idx === currentStep;
                                  return (
                                    <div key={step} className="tracking-step-ultra">
                                      <div className={`tracking-dot-ultra ${isCurrent ? 'current' : done ? 'done' : 'pending'}`}>
                                        {done && !isCurrent ? '✓' : idx + 1}
                                      </div>
                                      <div style={{
                                        flex: 1,
                                        padding: '4px 0',
                                        opacity: done ? 1 : 0.4,
                                        transition: 'opacity 0.4s',
                                      }}>
                                        <strong style={{
                                          fontSize: '15px', fontWeight: '800',
                                          color: isCurrent ? '#ff6b00' : done ? '#fff' : '#475569',
                                          display: 'flex', alignItems: 'center', gap: '10px',
                                        }}>
                                          <span style={{ fontSize: '18px' }}>{info.icon}</span>
                                          {info.title}
                                          {isCurrent && (
                                            <span style={{
                                              fontSize: '10px', fontWeight: '800',
                                              background: 'rgba(255,107,0,0.1)',
                                              color: '#ff6b00',
                                              padding: '3px 10px', borderRadius: '8px',
                                              textTransform: 'uppercase', letterSpacing: '1px',
                                              border: '1px solid rgba(255,107,0,0.2)',
                                            }}>Current</span>
                                          )}
                                        </strong>
                                        <p style={{
                                          fontSize: '13px', color: '#64748b',
                                          margin: '4px 0 0 0', fontWeight: '500',
                                        }}>{info.desc}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {order.status === 'PENDING' && (
                                <button
                                  type="button"
                                  onClick={() => cancelOrder(order.id)}
                                  disabled={cancellingId === order.id}
                                  style={{
                                    marginTop: '24px', width: '100%', padding: '12px 16px',
                                    borderRadius: '12px', border: '1px solid rgba(239,68,68,0.35)',
                                    background: 'rgba(239,68,68,0.08)', color: '#f87171',
                                    fontWeight: '700', cursor: 'pointer',
                                  }}
                                >
                                  {cancellingId === order.id ? 'Cancelling...' : 'Cancel order'}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  🦶 FOOTER                                  */}
      {/* ═══════════════════════════════════════════ */}
      <footer style={{
        background: '#030305',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        position: 'relative', zIndex: 1,
        padding: '50px 60px 30px',
      }}>
        <div style={{
          maxWidth: '1400px', margin: '0 auto',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
              width: '34px', height: '34px', borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: '900', color: '#fff', fontSize: '16px', fontStyle: 'italic',
            }}>K</div>
            <span style={{
              fontSize: '18px', fontWeight: '900', color: '#fff',
              fontFamily: "'Space Grotesk', sans-serif",
            }}>Kick<span style={{ color: '#ff6b00' }}>Vault</span></span>
          </div>
          <span style={{ fontSize: '13px', color: '#475569' }}>
            © 2026 KickVault. All rights reserved.
          </span>
        </div>
      </footer>
    </main>
  );
}

export default MyOrders;