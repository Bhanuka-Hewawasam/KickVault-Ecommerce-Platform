import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [cartMsg, setCartMsg] = useState('');
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '', address: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const userId = localStorage.getItem('userId');
  const email = localStorage.getItem('email');

  // Scroll & Parallax State
  const [scrollY, setScrollY] = useState(0);
  const [visibleCards, setVisibleCards] = useState(new Set());
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [countdown, setCountdown] = useState({ h: 23, m: 59, s: 59 });
  const cardRefs = useRef([]);
  const heroRef = useRef(null);


  // Intersection Observer for card animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleCards((prev) => new Set([...prev, entry.target.dataset.index]));
          }
        });
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [products]);

  // Feature rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) { h = 23; m = 59; s = 59; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    setHeroLoaded(true);

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) { fetchProducts(); return; }
    try {
      const res = await API.get('/products/search', { params: { name: search } });
      setProducts(res.data);
    } catch (err) { console.error(err); }
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    fetchProducts();
  };

  const handleCategory = async (cat) => {
    setCategory(cat);
    try {
      const res = cat
        ? await API.get(`/products/category/${encodeURIComponent(cat)}`)
        : await API.get('/products');
      setProducts(res.data);
    } catch (err) { console.error(err); }
  };

  const addToCart = async (product) => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }

    const sizes = product.availableSizes
      ? product.availableSizes.split(',')
      : (product.sizes || []);
    const selectedSize = product.selectedSize || null;

    if (sizes.length > 0 && !selectedSize) {
      setCartMsg('Please select a size ❌');
      setTimeout(() => setCartMsg(''), 2000);
      return;
    }

    const uid = localStorage.getItem('userId');
    try {
      await API.post('/cart/add', {
        userId: Number(uid),
        productId: product.id,
        quantity: 1,
        selectedSize: selectedSize || null,
      });
      setCartMsg('Added to cart! ✅');
      setTimeout(() => setCartMsg(''), 2000);
    } catch (err) {
      setCartMsg(`${err.response?.data?.message || 'Failed to add to cart'} ❌`);
      setTimeout(() => setCartMsg(''), 3000);
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
    if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
    if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
    return (b.id || 0) - (a.id || 0);
  });

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const openProfile = async () => {
    setShowProfile(true);
    setEditMode(false);
    setProfileMsg('');
    try {
      const res = await API.get(`/users/${userId}`);
      setProfile(res.data);
      setProfileForm({
        fullName: res.data.fullName || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
      });
    } catch (err) { console.error(err); }
  };

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const saveProfile = async () => {
    try {
      const res = await API.put(`/users/${userId}`, profileForm);
      setProfile(res.data);
      setEditMode(false);
      setProfileMsg('Profile updated ✅');
    } catch (err) {
      setProfileMsg(`${err.response?.data?.message || 'Failed to update profile'} ❌`);
    }
  };

  const handlePwChange = (e) => {
    setPwForm({ ...pwForm, [e.target.name]: e.target.value });
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setProfileMsg('New passwords do not match ❌');
      return;
    }
    try {
      await API.put(`/users/${userId}/password`, {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setProfileMsg('Password changed successfully ✅');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setProfileMsg(err.response?.data?.message || 'Failed to change password ❌');
    }
  };

  const categories = ['Men', 'Women', 'Kids', 'Sports', 'Casual'];

  const features = [
    { icon: '🔒', title: 'Vault Verified', desc: '100% Authenticity Guaranteed' },
    { icon: '🚀', title: 'Express Drop', desc: 'Same Day Shipping Available' },
    { icon: '💎', title: 'Premium Tier', desc: 'Exclusive Members Access' },
    { icon: '🌍', title: 'Global Matrix', desc: 'Worldwide Secure Delivery' },
  ];

  const brandLogos = [
    { name: 'NIKE', emoji: '✓' },
    { name: 'ADIDAS', emoji: '▲' },
    { name: 'JORDAN', emoji: '🏀' },
    { name: 'NEW BALANCE', emoji: 'NB' },
    { name: 'PUMA', emoji: '🐆' },
    { name: 'YEEZY', emoji: 'YZY' },
    { name: 'CONVERSE', emoji: '★' },
    { name: 'VANS', emoji: '◆' },
  ];

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <main className="kv-page kv-shop" style={{
      backgroundColor: '#050508',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif",
      color: '#f8fafc',
      overflowX: 'hidden',
      position: 'relative',
    }}>
      {/* ═══════════════════════════════════════════════════════════════ */}
      {/*  MASSIVE CSS ENGINE — ANIMATIONS, EFFECTS, LUXURY STYLES     */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        /* ═══ SCROLL REVEAL ═══ */
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(60px) scale(0.95); filter: blur(10px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes revealLeft {
          from { opacity: 0; transform: translateX(-80px); filter: blur(8px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        @keyframes revealRight {
          from { opacity: 0; transform: translateX(80px); filter: blur(8px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        @keyframes revealScale {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }

        /* ═══ FLOATING PARTICLES ═══ */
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
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        /* ═══ GLOW PULSE ═══ */
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 107, 0, 0.2); }
          50% { box-shadow: 0 0 40px rgba(255, 107, 0, 0.5), 0 0 80px rgba(255, 107, 0, 0.2); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(255, 107, 0, 0.1); }
          50% { border-color: rgba(255, 107, 0, 0.4); }
        }

        /* ═══ TEXT EFFECTS ═══ */
        @keyframes textShimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes typewriter {
          from { width: 0; }
          to { width: 100%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        /* ═══ MARQUEE ═══ */
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }

        /* ═══ ORBIT ═══ */
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(150px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(150px) rotate(-360deg); }
        }

        /* ═══ GRADIENT SHIFT ═══ */
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* ═══ CARD STYLES ═══ */
        .ultra-card {
          background: rgba(15, 20, 35, 0.6);
          backdrop-filter: blur(40px);
          border-radius: 28px;
          border: 1px solid rgba(255, 255, 255, 0.04);
          transition: all 0.7s cubic-bezier(0.16, 1, 0.3, 1);
          overflow: hidden;
          position: relative;
        }
        .ultra-card::before {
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
        .ultra-card:hover::before {
          opacity: 1;
          animation: gradientShift 3s ease infinite;
        }
        .ultra-card:hover {
          transform: translateY(-16px) scale(1.02);
          box-shadow:
            0 40px 80px rgba(0, 0, 0, 0.5),
            0 0 60px rgba(255, 107, 0, 0.08);
        }
        .ultra-card .card-image {
          transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .ultra-card:hover .card-image {
          transform: scale(1.1) rotate(2deg);
        }
        .ultra-card .card-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 50%, rgba(5,5,8,0.95) 100%);
          opacity: 0;
          transition: opacity 0.5s ease;
        }
        .ultra-card:hover .card-overlay {
          opacity: 1;
        }

        /* ═══ LUXURY CHIP ═══ */
        .luxury-chip-v2 {
          padding: 14px 28px;
          border-radius: 16px;
          font-weight: 700;
          font-size: 14px;
          border: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(255,255,255,0.02);
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          letter-spacing: 0.5px;
          position: relative;
          overflow: hidden;
        }
        .luxury-chip-v2::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #ff6b00, #ff3d00);
          opacity: 0;
          transition: opacity 0.4s ease;
          border-radius: inherit;
        }
        .luxury-chip-v2.active::before { opacity: 1; }
        .luxury-chip-v2.active {
          color: #fff;
          border-color: transparent;
          box-shadow: 0 15px 30px rgba(255, 107, 0, 0.3);
          transform: scale(1.05);
        }
        .luxury-chip-v2 span { position: relative; z-index: 1; }
        .luxury-chip-v2:hover:not(.active) {
          background: rgba(255,255,255,0.08);
          color: #fff;
          border-color: rgba(255,255,255,0.15);
          transform: translateY(-2px);
        }

        /* ═══ BUTTON GLOW V2 ═══ */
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
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.4s;
        }
        .btn-glow-v2:hover::before { opacity: 1; }
        .btn-glow-v2:hover {
          box-shadow: 0 12px 40px rgba(255, 107, 0, 0.5);
          transform: translateY(-3px) scale(1.02);
        }

        /* ═══ TOAST ═══ */
        .toast-v2 {
          position: fixed;
          bottom: 30px;
          right: 30px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          border: 1px solid rgba(255,107,0,0.3);
          color: #fff;
          padding: 20px 30px;
          border-radius: 20px;
          font-weight: 700;
          box-shadow: 0 25px 50px rgba(0,0,0,0.5), 0 0 30px rgba(255,107,0,0.1);
          z-index: 1000;
          animation: revealUp 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          backdrop-filter: blur(20px);
        }

        /* ═══ GLASS MORPHISM ═══ */
        .glass-premium {
          background: rgba(255,255,255,0.02);
          backdrop-filter: blur(40px);
          border: 1px solid rgba(255,255,255,0.05);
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

        /* ═══ FOOTER LINKS ═══ */
        .footer-link-v2 {
          color: #64748b;
          text-decoration: none;
          transition: all 0.3s ease;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .footer-link-v2:hover {
          color: #ff6b00;
          transform: translateX(5px);
        }

        /* ═══ NOISE TEXTURE ═══ */
        .noise-overlay {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 9999;
          opacity: 0.015;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }

        /* ═══ RESPONSIVE ═══ */
        @media (max-width: 768px) {
          .hero-title { font-size: 36px !important; }
          .hero-section { height: auto !important; min-height: 500px !important; padding: 40px 25px !important; }
          .hero-stats { display: none !important; }
          .nav-desktop { display: none !important; }
          .products-grid { grid-template-columns: 1fr !important; }
          .footer-grid { flex-direction: column !important; }
        }
      `}</style>

      {/* ═══ NOISE TEXTURE OVERLAY ═══ */}
      <div className="noise-overlay" />

      {/* ═══ AMBIENT BACKGROUND EFFECTS ═══ */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
      }}>
        {/* Floating orbs */}
        <div style={{
          position: 'absolute',
          top: '10%', left: '5%',
          width: '400px', height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.06) 0%, transparent 70%)',
          animation: 'float2 20s ease-in-out infinite',
          filter: 'blur(60px)',
        }} />
        <div style={{
          position: 'absolute',
          top: '60%', right: '10%',
          width: '350px', height: '350px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)',
          animation: 'float2 25s ease-in-out infinite reverse',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '20%', left: '40%',
          width: '300px', height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)',
          animation: 'float1 30s ease-in-out infinite',
          filter: 'blur(70px)',
        }} />

        {/* Grid pattern */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          opacity: 0.5,
        }} />
      </div>

      {/* ═══════════════════════════════════════════ */}
      {/*  🧭 ULTRA PREMIUM NAVBAR                   */}
      {/* ═══════════════════════════════════════════ */}
      <nav className="kv-store-nav" style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: scrollY > 50
          ? 'rgba(5, 5, 8, 0.85)'
          : 'rgba(5, 5, 8, 0.4)',
        backdropFilter: 'blur(30px)',
        borderBottom: `1px solid rgba(255,255,255,${scrollY > 50 ? '0.06' : '0.02'})`,
        padding: '0 60px',
        height: '80px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        transition: 'all 0.5s ease',
      }}>
        {/* Brand */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
          onClick={() => navigate('/shop')}
        >
          <div style={{
            background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
            width: '48px', height: '48px',
            borderRadius: '16px',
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
              display: 'block', marginTop: '1px'
            }}>PREMIUM SNEAKER MATRIX</span>
          </div>
        </div>

        {/* Nav Actions */}
        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {localStorage.getItem('token') ? (
            <>
              <button onClick={() => navigate('/cart')} style={{
                background: 'rgba(255,255,255,0.04)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.06)',
                padding: '12px 24px', borderRadius: '14px', fontWeight: '700',
                display: 'flex', alignItems: 'center', gap: '10px',
                cursor: 'pointer', transition: 'all 0.3s',
                fontSize: '14px', fontFamily: 'inherit',
              }}
                onMouseOver={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                }}
              >🛒 Cart</button>

              <div onClick={openProfile} style={{
                background: 'linear-gradient(135deg, #1e293b, #0f172a)',
                border: '2px solid rgba(255,107,0,0.2)',
                width: '44px', height: '44px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontWeight: '700', fontSize: '18px',
                transition: 'all 0.3s',
              }}
                onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(255,107,0,0.6)'}
                onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,107,0,0.2)'}
                title={email}
              >👤</div>

              <button onClick={handleLogout} style={{
                background: 'transparent', color: '#ef4444',
                border: '1px solid rgba(239,68,68,0.15)',
                padding: '12px 22px', borderRadius: '14px',
                fontWeight: '700', cursor: 'pointer', fontSize: '14px',
                fontFamily: 'inherit', transition: 'all 0.3s',
              }}
                onMouseOver={e => {
                  e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
                  e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'rgba(239,68,68,0.15)';
                }}
              >Logout</button>
            </>
          ) : (
            <button onClick={() => navigate('/login')} className="btn-glow-v2" style={{
              color: '#fff', border: 'none', padding: '14px 28px',
              borderRadius: '14px', fontWeight: '800', cursor: 'pointer',
              fontSize: '14px', fontFamily: 'inherit',
            }}>Sign In →</button>
          )}
        </div>
      </nav>

      {/* ═══ TOAST ═══ */}
      {cartMsg && <div className="toast-v2">{cartMsg}</div>}

      {/* ═══════════════════════════════════════════ */}
      {/*  🎬 CINEMATIC HERO SECTION                  */}
      {/* ═══════════════════════════════════════════ */}
      <section ref={heroRef} className="hero-section kv-store-hero" style={{
        position: 'relative',
        height: '640px',
        margin: '20px 40px',
        borderRadius: '36px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        zIndex: 1,
      }}>
        {/* Video Background */}
        <video
          autoPlay loop muted playsInline
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover', zIndex: 1,
            opacity: heroLoaded ? 0.4 : 0,
            transition: 'opacity 2s ease',
            transform: `scale(${1 + scrollY * 0.0003})`,
          }}
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-shoes-on-a-display-counter-41554-large.mp4" type="video/mp4" />
        </video>

        {/* Gradient overlays */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2,
          background: `
            linear-gradient(135deg, rgba(5,5,8,0.97) 0%, rgba(5,5,8,0.7) 40%, rgba(5,5,8,0.3) 70%, rgba(5,5,8,0.5) 100%),
            radial-gradient(ellipse at 20% 50%, rgba(255,107,0,0.08) 0%, transparent 50%)
          `,
        }} />

        {/* Animated line */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, zIndex: 5,
          width: '100%', height: '2px',
          background: 'linear-gradient(90deg, transparent, #ff6b00, transparent)',
          backgroundSize: '200% 100%',
          animation: 'gradientShift 4s linear infinite',
        }} />

        {/* Hero Content */}
        <div className="kv-hero-copy" style={{
          padding: '60px 70px',
          maxWidth: '60%',
          zIndex: 3,
          opacity: heroLoaded ? 1 : 0,
          transform: heroLoaded ? 'translateY(0)' : 'translateY(40px)',
          transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.3s',
        }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            background: 'rgba(255,107,0,0.1)', border: '1px solid rgba(255,107,0,0.2)',
            padding: '8px 20px', borderRadius: '50px', marginBottom: '28px',
          }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%', background: '#ff6b00',
              animation: 'glowPulse 2s ease-in-out infinite',
            }} />
            <span style={{
              fontSize: '12px', fontWeight: '800', color: '#ff6b00',
              textTransform: 'uppercase', letterSpacing: '2px',
            }}>Live Drop Season</span>
          </div>

          {/* Title */}
          <h2 className="hero-title" style={{
            fontSize: '62px', margin: '0 0 24px 0',
            fontWeight: '900', lineHeight: 1.05, letterSpacing: '-2px',
            fontFamily: "'Space Grotesk', sans-serif",
          }}>
            <span style={{ color: '#fff' }}>Where </span>
            <span style={{
              background: 'linear-gradient(135deg, #ff6b00 0%, #ff3d00 40%, #ff8533 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'textShimmer 4s linear infinite',
            }}>Luxury</span>
            <br />
            <span style={{ color: '#fff' }}>Meets </span>
            <span style={{ color: '#94a3b8', fontWeight: '300', fontStyle: 'italic' }}>Street Culture.</span>
          </h2>

          {/* Subtitle */}
          <p style={{
            color: '#94a3b8', fontSize: '17px', lineHeight: 1.7,
            maxWidth: '500px', fontWeight: '400', marginBottom: '35px',
          }}>
            The definitive portal for verified rare drops, supreme engineering,
            and iconic street statements. Authenticated. Secured. Delivered.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button className="btn-glow-v2" style={{
              color: '#fff', border: 'none',
              padding: '18px 40px', borderRadius: '18px',
              fontWeight: '800', fontSize: '16px', cursor: 'pointer',
              fontFamily: 'inherit', letterSpacing: '0.5px',
            }} onClick={() => document.getElementById('kv-collection')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore Vault →
            </button>
            <button style={{
              background: 'rgba(255,255,255,0.04)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              padding: '18px 36px', borderRadius: '18px',
              fontWeight: '700', fontSize: '16px', cursor: 'pointer',
              fontFamily: 'inherit', backdropFilter: 'blur(10px)',
              transition: 'all 0.4s',
            }}
              onMouseOver={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
              }}
            >
              View Collection
            </button>
          </div>
        </div>

        {/* Hero Stats Panel */}
        <div className="hero-stats" style={{
          position: 'absolute', right: '60px', top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 3,
          display: 'flex', flexDirection: 'column', gap: '20px',
          opacity: heroLoaded ? 1 : 0,
          transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.6s',
        }}>
          {/* Countdown */}
          <div style={{
            background: 'rgba(5,5,8,0.7)', backdropFilter: 'blur(30px)',
            padding: '30px 35px', borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.06)',
            textAlign: 'center',
          }}>
            <span style={{
              fontSize: '11px', color: '#ff6b00', fontWeight: '800',
              textTransform: 'uppercase', letterSpacing: '2px',
            }}>Next Drop In</span>
            <div style={{
              display: 'flex', gap: '12px', marginTop: '12px',
              justifyContent: 'center',
            }}>
              {[
                { val: pad(countdown.h), label: 'HRS' },
                { val: pad(countdown.m), label: 'MIN' },
                { val: pad(countdown.s), label: 'SEC' },
              ].map((t, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <span style={{
                    fontSize: '36px', fontWeight: '900', color: '#fff',
                    fontFamily: "'Space Grotesk', monospace",
                    display: 'block', lineHeight: 1,
                  }}>{t.val}</span>
                  <span style={{
                    fontSize: '9px', color: '#64748b', fontWeight: '700',
                    letterSpacing: '1px',
                  }}>{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Count */}
          <div style={{
            background: 'rgba(5,5,8,0.7)', backdropFilter: 'blur(30px)',
            padding: '25px 35px', borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.06)',
            textAlign: 'center',
          }}>
            <span style={{
              fontSize: '11px', color: '#94a3b8', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '1.5px',
            }}>Vault Status</span>
            <strong style={{
              fontSize: '56px', display: 'block', margin: '4px 0',
              fontFamily: "'Space Grotesk', sans-serif",
              background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              fontWeight: '900', lineHeight: 1,
            }}>{products.length}</strong>
            <span style={{
              fontSize: '11px', fontWeight: '700',
              background: 'rgba(74,222,128,0.1)', color: '#4ade80',
              padding: '4px 14px', borderRadius: '20px',
              border: '1px solid rgba(74,222,128,0.15)',
            }}>⚡ Live Assets</span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  🏆 BRAND MARQUEE                           */}
      {/* ═══════════════════════════════════════════ */}
      <section className="kv-brand-strip" style={{
        padding: '30px 0',
        overflow: 'hidden',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.03)',
        margin: '0 40px',
        position: 'relative', zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          animation: 'marquee 20s linear infinite',
          width: 'max-content',
        }}>
          {[...brandLogos, ...brandLogos].map((brand, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '0 50px',
              color: '#334155', fontSize: '16px', fontWeight: '800',
              letterSpacing: '3px', textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', sans-serif",
              whiteSpace: 'nowrap',
              transition: 'color 0.3s',
            }}>
              <span style={{ fontSize: '20px' }}>{brand.emoji}</span>
              {brand.name}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  ✨ FEATURE CARDS                            */}
      {/* ═══════════════════════════════════════════ */}
      <section className="kv-benefits" style={{
        maxWidth: '1400px', margin: '50px auto', padding: '0 40px',
        position: 'relative', zIndex: 1,
      }}>
        <div className="kv-benefit-grid" style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px',
        }}>
          {features.map((feat, i) => (
            <div key={i} className="kv-benefit-card" style={{
              padding: '30px',
              borderRadius: '24px',
              background: activeFeature === i
                ? 'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,61,0,0.05))'
                : 'rgba(255,255,255,0.02)',
              border: `1px solid ${activeFeature === i ? 'rgba(255,107,0,0.2)' : 'rgba(255,255,255,0.04)'}`,
              transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              cursor: 'pointer',
              transform: activeFeature === i ? 'translateY(-4px)' : 'none',
            }}>
              <span style={{ fontSize: '32px', display: 'block', marginBottom: '14px' }}>
                {feat.icon}
              </span>
              <h4 style={{
                fontSize: '16px', fontWeight: '800', color: '#fff',
                margin: '0 0 8px 0',
              }}>{feat.title}</h4>
              <p style={{
                fontSize: '13px', color: '#64748b', margin: 0,
                fontWeight: '500', lineHeight: 1.5,
              }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  🔍 SEARCH & FILTER HUB                     */}
      {/* ═══════════════════════════════════════════ */}
      <section className="kv-discovery" style={{
        maxWidth: '1400px', margin: '0 auto 40px', padding: '0 40px',
        position: 'relative', zIndex: 1,
      }}>
        <div className="glass-premium kv-discovery-panel" style={{
          padding: '30px',
          borderRadius: '28px',
          display: 'flex', flexDirection: 'column', gap: '22px',
        }}>
          {/* Search Bar */}
          <div style={{ display: 'flex', gap: '14px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{
                position: 'absolute', left: '22px', top: '50%',
                transform: 'translateY(-50%)', fontSize: '18px', color: '#64748b',
              }}>🔎</span>
              <input
                type="text"
                placeholder="Search premium vault drops..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                style={{
                  width: '100%', padding: '18px 20px 18px 56px',
                  borderRadius: '16px',
                  border: '1px solid rgba(255,255,255,0.05)',
                  backgroundColor: 'rgba(5,5,8,0.6)',
                  fontSize: '15px', color: '#fff',
                  transition: 'all 0.3s', outline: 'none',
                  fontFamily: 'inherit',
                }}
                onFocus={e => {
                  e.target.style.borderColor = 'rgba(255,107,0,0.3)';
                  e.target.style.boxShadow = '0 0 30px rgba(255,107,0,0.05)';
                }}
                onBlur={e => {
                  e.target.style.borderColor = 'rgba(255,255,255,0.05)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <button onClick={handleSearch} className="btn-glow-v2" style={{
              color: '#fff', border: 'none',
              padding: '0 38px', borderRadius: '16px',
              fontWeight: '800', fontSize: '15px', cursor: 'pointer',
              fontFamily: 'inherit',
            }}>Search</button>
            <button type="button" className="kv-clear-filters" onClick={handleResetFilters}>Clear</button>
          </div>

          {/* Category Chips */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleCategory('')}
              className={`luxury-chip-v2 ${category === '' ? 'active' : ''}`}
            >
              <span>🔥 All Drops</span>
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategory(cat)}
                className={`luxury-chip-v2 ${category === cat ? 'active' : ''}`}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  📦 PRODUCTS GRID                            */}
      {/* ═══════════════════════════════════════════ */}
      <section id="kv-collection" className="kv-collection" style={{
        maxWidth: '1400px', margin: '0 auto', padding: '0 40px 80px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Section Header */}
        <div className="kv-collection-head" style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-end', marginBottom: '40px',
        }}>
          <div>
            <span style={{
              fontSize: '12px', color: '#ff6b00', fontWeight: '800',
              textTransform: 'uppercase', letterSpacing: '3px',
              display: 'block', marginBottom: '10px',
            }}>CURATED COLLECTION</span>
            <h2 style={{
              fontSize: '42px', fontWeight: '900', letterSpacing: '-1.5px',
              margin: 0, color: '#fff',
              fontFamily: "'Space Grotesk', sans-serif",
            }}>
              Hyper <span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Drops</span>
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{
              fontSize: '14px', color: '#64748b', fontWeight: '600',
            }}>
              Showing {products.length} assets
            </span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              aria-label="Sort products"
              style={{
                background: 'rgba(255,255,255,0.04)', color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px',
                padding: '10px 14px', fontSize: '14px', fontWeight: '600',
                fontFamily: 'inherit', cursor: 'pointer',
              }}
            >
              <option value="newest" style={{ color: '#0f172a' }}>Newest first</option>
              <option value="price-asc" style={{ color: '#0f172a' }}>Price: low to high</option>
              <option value="price-desc" style={{ color: '#0f172a' }}>Price: high to low</option>
              <option value="name" style={{ color: '#0f172a' }}>Name A–Z</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{
            textAlign: 'center', padding: '120px 0',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: '20px',
          }}>
            <div style={{
              width: '50px', height: '50px', border: '3px solid rgba(255,255,255,0.05)',
              borderTop: '3px solid #ff6b00', borderRadius: '50%',
              animation: 'orbit 1s linear infinite',
            }} />
            <span style={{
              fontSize: '15px', color: '#64748b', fontWeight: '700',
              letterSpacing: '3px', textTransform: 'uppercase',
            }}>DECRYPTING VAULT...</span>
          </div>
        ) : products.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '120px 0', color: '#64748b',
            background: 'rgba(255,255,255,0.01)', borderRadius: '28px',
            border: '1px solid rgba(255,255,255,0.04)',
          }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>🔍</span>
            <span style={{ fontSize: '16px', fontWeight: '700' }}>No assets found in this sector.</span>
          </div>
        ) : (
          <div className="products-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '30px',
          }}>
            {sortedProducts.map((product, index) => (
              <article
                key={product.id}
                ref={el => cardRefs.current[index] = el}
                data-index={index}
                className="ultra-card kv-product-card"
                style={{
                  opacity: visibleCards.has(String(index)) ? 1 : 0,
                  transform: visibleCards.has(String(index))
                    ? 'translateY(0) scale(1)'
                    : 'translateY(60px) scale(0.95)',
                  transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(index * 0.08, 0.5)}s`,
                }}
              >
                {/* Image */}
                <Link to={`/product/${product.id}`} className="kv-product-media" style={{
                  display: 'block', height: '320px',
                  backgroundColor: '#0a0e18',
                  position: 'relative', overflow: 'hidden',
                }}>
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="card-image"
                      loading="lazy"
                      style={{
                        width: '100%', height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <div style={{
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', height: '100%',
                      fontSize: '60px', opacity: 0.3,
                    }}>👟</div>
                  )}

                  {/* Overlay on hover */}
                  <div className="card-overlay" />

                  {/* Category Badge */}
                  <span style={{
                    position: 'absolute', top: '20px', left: '20px',
                    background: 'rgba(5,5,8,0.7)', backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#fff', padding: '7px 16px', borderRadius: '12px',
                    fontSize: '11px', fontWeight: '800',
                    textTransform: 'uppercase', letterSpacing: '1.5px',
                    zIndex: 3,
                  }}>{product.category}</span>

                  {/* Quick view on hover */}
                  <div style={{
                    position: 'absolute', bottom: '20px', left: '20px', right: '20px',
                    zIndex: 3, display: 'flex', justifyContent: 'center',
                  }}>
                    <span style={{
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(10px)',
                      color: '#fff', padding: '10px 24px',
                      borderRadius: '12px', fontSize: '12px',
                      fontWeight: '700', textDecoration: 'none',
                      border: '1px solid rgba(255,255,255,0.1)',
                      letterSpacing: '1px', textTransform: 'uppercase',
                    }}>Quick View →</span>
                  </div>
                </Link>

                {/* Content */}
                <div className="kv-product-content" style={{ padding: '28px' }}>
                  <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{
                      fontSize: '20px', fontWeight: '800', color: '#fff',
                      margin: '0 0 10px 0', lineHeight: 1.3,
                      transition: 'color 0.3s',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                      onMouseOver={e => e.currentTarget.style.color = '#ff6b00'}
                      onMouseOut={e => e.currentTarget.style.color = '#fff'}
                    >{product.name}</h3>
                  </Link>

                  <p style={{
                    fontSize: '14px', color: '#64748b',
                    height: '42px', overflow: 'hidden',
                    margin: '0 0 24px 0', lineHeight: 1.5,
                  }}>{product.description}</p>

                  {/* Price & Stock */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', marginBottom: '24px',
                  }}>
                    <span className="kv-price" style={{
                      fontSize: '24px', fontWeight: '900', color: '#fff',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}>
                      Rs. {product.price.toLocaleString()}
                    </span>
                    <span className={`kv-stock ${product.stockQuantity > 0 ? '' : 'out'}`} style={{
                      fontSize: '11px', fontWeight: '800',
                      padding: '6px 14px', borderRadius: '10px',
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                      backgroundColor: product.stockQuantity > 0
                        ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)',
                      color: product.stockQuantity > 0 ? '#4ade80' : '#f87171',
                      border: `1px solid ${product.stockQuantity > 0
                        ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)'}`,
                    }}>
                      {product.stockQuantity > 0
                        ? `${product.stockQuantity} In Vault`
                        : 'Depleted'}
                    </span>
                  </div>

                  {/* Add to Cart */}
                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.stockQuantity === 0}
                    className="kv-add-cart"
                    style={{
                      width: '100%',
                      background: product.stockQuantity > 0
                        ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)',
                      color: product.stockQuantity > 0 ? '#fff' : '#475569',
                      border: product.stockQuantity > 0
                        ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(255,255,255,0.03)',
                      padding: '16px', borderRadius: '16px',
                      fontWeight: '800', fontSize: '14px',
                      letterSpacing: '0.5px',
                      cursor: product.stockQuantity > 0 ? 'pointer' : 'not-allowed',
                      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                      fontFamily: 'inherit',
                    }}
                    onMouseOver={e => {
                      if (product.stockQuantity > 0) {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #ff6b00, #ff3d00)';
                        e.currentTarget.style.borderColor = 'transparent';
                        e.currentTarget.style.boxShadow = '0 12px 30px rgba(255,107,0,0.25)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseOut={e => {
                      if (product.stockQuantity > 0) {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.transform = 'none';
                      }
                    }}
                  >
                    {product.stockQuantity > 0 ? '🛒 Claim Allocation' : 'Vault Depleted'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  📊 STATS BANNER                             */}
      {/* ═══════════════════════════════════════════ */}
      <section className="kv-proof-strip" style={{
        margin: '0 40px 80px',
        padding: '60px',
        borderRadius: '32px',
        background: 'linear-gradient(135deg, rgba(255,107,0,0.08) 0%, rgba(255,61,0,0.03) 100%)',
        border: '1px solid rgba(255,107,0,0.1)',
        display: 'flex',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        gap: '30px',
        position: 'relative', zIndex: 1,
      }}>
        {[
          { num: '50K+', label: 'Active Members', icon: '👥' },
          { num: '100%', label: 'Verified Authentic', icon: '✓' },
          { num: '24/7', label: 'Vault Monitoring', icon: '🛡️' },
          { num: '150+', label: 'Global Partners', icon: '🌍' },
        ].map((stat, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>
              {stat.icon}
            </span>
            <strong style={{
              fontSize: '40px', fontWeight: '900', color: '#fff',
              display: 'block', fontFamily: "'Space Grotesk', sans-serif",
              letterSpacing: '-1px',
            }}>{stat.num}</strong>
            <span style={{
              fontSize: '13px', color: '#94a3b8', fontWeight: '600',
              textTransform: 'uppercase', letterSpacing: '1px',
            }}>{stat.label}</span>
          </div>
        ))}
      </section>

      {/* ═══════════════════════════════════════════ */}
      {/*  🦶 PREMIUM FOOTER                           */}
      {/* ═══════════════════════════════════════════ */}
      <footer className="kv-store-footer" style={{
        background: '#030305',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        position: 'relative', zIndex: 1,
      }}>
        {/* Newsletter */}
        <div style={{
          maxWidth: '1400px', margin: '0 auto',
          padding: '60px 60px 50px',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', flexWrap: 'wrap', gap: '30px',
        }}>
          <div>
            <h3 style={{
              fontSize: '28px', fontWeight: '900', color: '#fff', margin: '0 0 8px 0',
              fontFamily: "'Space Grotesk', sans-serif", letterSpacing: '-0.5px',
            }}>Stay in the <span style={{ color: '#ff6b00' }}>Loop</span></h3>
            <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
              Get exclusive drop alerts and early access invites.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="email"
              placeholder="Enter your email"
              style={{
                padding: '16px 24px', borderRadius: '14px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                color: '#fff', fontSize: '14px', width: '280px',
                outline: 'none', fontFamily: 'inherit',
              }}
            />
            <button className="btn-glow-v2" style={{
              color: '#fff', border: 'none', padding: '16px 30px',
              borderRadius: '14px', fontWeight: '800', cursor: 'pointer',
              fontSize: '14px', fontFamily: 'inherit',
            }}>Subscribe</button>
          </div>
        </div>

        {/* Footer Grid */}
        <div className="footer-grid" style={{
          maxWidth: '1400px', margin: '0 auto',
          padding: '50px 60px',
          display: 'flex', flexWrap: 'wrap',
          justifyContent: 'space-between', gap: '50px',
        }}>
          {/* Brand */}
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                width: '36px', height: '36px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: '900', color: '#fff', fontSize: '18px', fontStyle: 'italic',
              }}>K</div>
              <h3 style={{
                color: '#fff', margin: 0, fontSize: '22px', fontWeight: '900',
                fontFamily: "'Space Grotesk', sans-serif",
              }}>
                Kick<span style={{ color: '#ff6b00' }}>Vault</span>
              </h3>
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#64748b', maxWidth: '320px' }}>
              The international infrastructure for elite sneaker authentication
              and secure asset acquisition. Engineered for the culture.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              {['𝕏', 'in', 'f', '📷'].map((icon, i) => (
                <a key={i} href="#" style={{
                  width: '42px', height: '42px', borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#94a3b8', textDecoration: 'none',
                  transition: 'all 0.3s', fontSize: '14px', fontWeight: '700',
                }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#ff6b00';
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.borderColor = '#ff6b00';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.transform = 'none';
                  }}
                >{icon}</a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div style={{ flex: '1 1 160px' }}>
            <h4 style={{
              color: '#fff', fontSize: '13px', fontWeight: '800',
              marginBottom: '24px', textTransform: 'uppercase',
              letterSpacing: '2px',
            }}>Explore</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Link to="/shop" className="footer-link-v2">All Drops</Link>
              <span onClick={() => handleCategory('Men')} className="footer-link-v2" style={{ cursor: 'pointer' }}>Men's Collection</span>
              <span onClick={() => handleCategory('Women')} className="footer-link-v2" style={{ cursor: 'pointer' }}>Women's Collection</span>
              <span onClick={() => handleCategory('Sports')} className="footer-link-v2" style={{ cursor: 'pointer' }}>Sports Tech</span>
              <span onClick={() => handleCategory('Kids')} className="footer-link-v2" style={{ cursor: 'pointer' }}>Kids' Range</span>
            </div>
          </div>

          {/* Support */}
          <div style={{ flex: '1 1 160px' }}>
            <h4 style={{
              color: '#fff', fontSize: '13px', fontWeight: '800',
              marginBottom: '24px', textTransform: 'uppercase',
              letterSpacing: '2px',
            }}>Support</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <a href="#" className="footer-link-v2">Help Center</a>
              <a href="#" className="footer-link-v2">Shipping Info</a>
              <a href="#" className="footer-link-v2">Returns</a>
              <a href="#" className="footer-link-v2">Size Guide</a>
            </div>
          </div>

          {/* Contact */}
          <div style={{ flex: '1 1 240px' }}>
            <h4 style={{
              color: '#fff', fontSize: '13px', fontWeight: '800',
              marginBottom: '24px', textTransform: 'uppercase',
              letterSpacing: '2px',
            }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(255,107,0,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px',
                }}>✉️</span>
                <a href="mailto:support@kickvault.com" style={{
                  color: '#fff', textDecoration: 'none', fontWeight: '600',
                }}>support@kickvault.com</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#94a3b8' }}>
                <span style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.03)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px',
                }}>📍</span>
                <span>HQ — Colombo, Sri Lanka</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#94a3b8' }}>
                <span style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.03)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '16px',
                }}>📞</span>
                <span>+94 77 123 4567</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          maxWidth: '1400px', margin: '0 auto',
          borderTop: '1px solid rgba(255,255,255,0.04)',
          padding: '25px 60px',
          display: 'flex', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '15px',
          fontSize: '13px', color: '#475569',
        }}>
          <span>© 2026 KickVault. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '30px' }}>
            <a href="#" style={{ color: '#475569', textDecoration: 'none', transition: 'color 0.3s' }}
              onMouseOver={e => e.currentTarget.style.color = '#ff6b00'}
              onMouseOut={e => e.currentTarget.style.color = '#475569'}
            >Privacy Policy</a>
            <a href="#" style={{ color: '#475569', textDecoration: 'none', transition: 'color 0.3s' }}
              onMouseOver={e => e.currentTarget.style.color = '#ff6b00'}
              onMouseOut={e => e.currentTarget.style.color = '#475569'}
            >Terms of Service</a>
            <a href="#" style={{ color: '#475569', textDecoration: 'none', transition: 'color 0.3s' }}
              onMouseOver={e => e.currentTarget.style.color = '#ff6b00'}
              onMouseOut={e => e.currentTarget.style.color = '#475569'}
            >Cookie Settings</a>
          </div>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════ */}
      {/*  👤 PROFILE MODAL                            */}
      {/* ═══════════════════════════════════════════ */}
      {showProfile && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(3, 3, 5, 0.88)',
          backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 999,
          animation: 'revealScale 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }} onClick={() => setShowProfile(false)}>

          <div style={{
            background: 'linear-gradient(145deg, #0f1628 0%, #080b14 100%)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '32px', padding: '44px',
            width: '100%', maxWidth: '500px',
            boxShadow: '0 60px 120px rgba(0,0,0,0.8), 0 0 80px rgba(255,107,0,0.04)',
            maxHeight: '90vh', overflowY: 'auto',
          }} onClick={(e) => e.stopPropagation()}>

            {/* Modal Header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '30px',
            }}>
              <div>
                <h2 style={{
                  margin: 0, fontSize: '28px', fontWeight: '900',
                  letterSpacing: '-0.5px', color: '#fff',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}>
                  My <span style={{ color: '#ff6b00' }}>Profile</span>
                </h2>
                <span style={{
                  fontSize: '11px', color: '#64748b', fontWeight: '700',
                  textTransform: 'uppercase', letterSpacing: '2px',
                }}>Vault Account Settings</span>
              </div>
              <button onClick={() => setShowProfile(false)} style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                color: '#94a3b8', width: '40px', height: '40px',
                borderRadius: '12px', cursor: 'pointer',
                fontWeight: '800', fontSize: '16px',
                transition: 'all 0.3s', fontFamily: 'inherit',
              }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >✕</button>
            </div>

            {profileMsg && (
              <div style={{
                background: profileMsg.includes('❌')
                  ? 'rgba(239,68,68,0.08)' : 'rgba(74,222,128,0.08)',
                border: profileMsg.includes('❌')
                  ? '1px solid rgba(239,68,68,0.15)' : '1px solid rgba(74,222,128,0.15)',
                color: profileMsg.includes('❌') ? '#f87171' : '#4ade80',
                padding: '14px 20px', borderRadius: '14px',
                fontSize: '14px', fontWeight: '700', marginBottom: '25px',
              }}>{profileMsg}</div>
            )}

            {!profile ? (
              <div style={{
                color: '#64748b', fontWeight: '700',
                textAlign: 'center', padding: '50px 0',
                fontSize: '13px', letterSpacing: '2px',
              }}>DECRYPTING PROFILE...</div>
            ) : !editMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { label: 'Full Name', value: profile.fullName || 'Not Provided', color: '#fff' },
                  { label: 'Email', value: profile.email, color: '#ff6b00' },
                  { label: 'Phone', value: profile.phone || '—', color: '#fff' },
                  { label: 'Address', value: profile.address || '—', color: '#fff' },
                ].map((field, i) => (
                  <div key={i} style={{
                    background: 'rgba(255,255,255,0.02)',
                    padding: '16px 20px', borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.03)',
                  }}>
                    <span style={{
                      fontSize: '11px', color: '#64748b', fontWeight: '700',
                      textTransform: 'uppercase', letterSpacing: '1px',
                      display: 'block', marginBottom: '6px',
                    }}>{field.label}</span>
                    <strong style={{
                      color: field.color, fontSize: '15px', fontWeight: '700',
                    }}>{field.value}</strong>
                  </div>
                ))}

                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  padding: '16px 20px', borderRadius: '16px',
                  border: '1px solid rgba(255,255,255,0.03)',
                }}>
                  <span style={{
                    fontSize: '11px', color: '#64748b', fontWeight: '700',
                    textTransform: 'uppercase', letterSpacing: '1px',
                    display: 'block', marginBottom: '6px',
                  }}>Account Tier</span>
                  <span style={{
                    color: '#4ade80', fontSize: '12px', fontWeight: '800',
                    background: 'rgba(74,222,128,0.08)',
                    padding: '5px 12px', borderRadius: '8px',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    border: '1px solid rgba(74,222,128,0.1)',
                  }}>{profile.role}</span>
                </div>

                <button onClick={() => setEditMode(true)} className="btn-glow-v2" style={{
                  color: '#fff', border: 'none', padding: '16px',
                  borderRadius: '16px', fontWeight: '800', fontSize: '15px',
                  cursor: 'pointer', marginTop: '8px', fontFamily: 'inherit',
                }}>Edit Profile</button>

                <div style={{
                  height: '1px',
                  background: 'rgba(255,255,255,0.05)',
                  margin: '12px 0',
                }} />

                <h3 style={{
                  margin: '0 0 16px 0', fontSize: '18px',
                  fontWeight: '800', color: '#fff',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}>Change Password</h3>

                {[
                  { name: 'currentPassword', label: 'Current Password' },
                  { name: 'newPassword', label: 'New Password' },
                  { name: 'confirmPassword', label: 'Confirm New Password' },
                ].map((field) => (
                  <div key={field.name} style={{ display: 'grid', gap: '6px' }}>
                    <span style={{
                      fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                    }}>{field.label}</span>
                    <input
                      type="password"
                      name={field.name}
                      value={pwForm[field.name]}
                      onChange={handlePwChange}
                      style={{
                        width: '100%', padding: '14px 16px',
                        borderRadius: '12px', background: '#060911',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#fff', outline: 'none', fontFamily: 'inherit',
                      }}
                    />
                  </div>
                ))}

                <button onClick={changePassword} className="btn-glow-v2" style={{
                  color: '#fff', border: 'none', padding: '16px',
                  borderRadius: '16px', fontWeight: '800', fontSize: '15px',
                  cursor: 'pointer', marginTop: '5px', fontFamily: 'inherit',
                }}>Update Password</button>

                <button onClick={() => navigate('/my-orders')} style={{
                  background: 'rgba(255,255,255,0.03)', color: '#fff',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '16px', borderRadius: '16px', fontWeight: '800',
                  fontSize: '15px', cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all 0.3s', marginTop: '8px',
                }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >📦 View My Orders</button>
              </div>
            ) : (
              /* ═══ EDIT MODE ═══ */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {[
                  { name: 'fullName', label: 'Full Name', type: 'text' },
                  { name: 'phone', label: 'Phone Number', type: 'text' },
                ].map((field) => (
                  <div key={field.name} style={{ display: 'grid', gap: '6px' }}>
                    <span style={{
                      fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                    }}>{field.label}</span>
                    <input
                      type={field.type}
                      name={field.name}
                      value={profileForm[field.name]}
                      onChange={handleProfileChange}
                      style={{
                        width: '100%', padding: '14px 16px',
                        borderRadius: '12px', background: '#060911',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#fff', outline: 'none', fontFamily: 'inherit',
                      }}
                    />
                  </div>
                ))}
                <div style={{ display: 'grid', gap: '6px' }}>
                  <span style={{
                    fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                  }}>Shipping Address</span>
                  <textarea
                    name="address"
                    value={profileForm.address}
                    onChange={handleProfileChange}
                    rows="3"
                    style={{
                      width: '100%', padding: '14px 16px',
                      borderRadius: '12px', background: '#060911',
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: '#fff', outline: 'none',
                      fontFamily: 'inherit', resize: 'none',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '14px', marginTop: '15px' }}>
                  <button onClick={() => setEditMode(false)} style={{
                    flex: 1, background: 'rgba(255,255,255,0.03)',
                    color: '#94a3b8',
                    border: '1px solid rgba(255,255,255,0.06)',
                    padding: '16px', borderRadius: '16px',
                    fontWeight: '800', fontSize: '15px', cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}>Cancel</button>
                  <button onClick={saveProfile} className="btn-glow-v2" style={{
                    flex: 1, color: '#fff', border: 'none',
                    padding: '16px', borderRadius: '16px',
                    fontWeight: '800', fontSize: '15px', cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}>Save Changes</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Shop;