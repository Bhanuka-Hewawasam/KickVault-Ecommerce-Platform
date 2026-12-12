import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [cartMsg, setCartMsg] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  // Visual-only states
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [imageZoom, setImageZoom] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [activeTab, setActiveTab] = useState('details');
  const [addedAnimation, setAddedAnimation] = useState(false);
  const imageRef = useRef(null);

  const fetchProduct = useCallback(async () => {
    try {
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error(err);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
    setTimeout(() => setHeroLoaded(true), 100);

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchProduct]);

  const addToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    if (sizes.length > 0 && !selectedSize) {
      setCartMsg('Please select a size ❌');
      setTimeout(() => setCartMsg(''), 2000);
      return;
    }
    const userId = localStorage.getItem('userId');
    try {
      await API.post('/cart/add', {
        userId: Number(userId),
        productId: product.id,
        quantity,
        selectedSize: selectedSize || null,
      });
      setCartMsg('Added to cart! ✅');
      setAddedAnimation(true);
      setTimeout(() => { setCartMsg(''); setAddedAnimation(false); }, 2000);
    } catch (err) {
      setCartMsg(`${err.response?.data?.message || 'Failed to add to cart'} ❌`);
      setTimeout(() => setCartMsg(''), 3000);
    }
  };

  const colors = product?.availableColors
    ? product.availableColors.split(',').map(c => c.trim()).filter(Boolean)
    : [];

  const sizes = product?.availableSizes
    ? product.availableSizes.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  // Image zoom mouse tracking
  const handleImageMouse = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <main className="kv-page kv-product-page" style={{
      backgroundColor: '#050508',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif",
      color: '#f8fafc',
      overflowX: 'hidden',
      position: 'relative',
    }}>
      {/* ═══ CSS ENGINE ═══ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        @keyframes revealUp {
          from { opacity: 0; transform: translateY(50px) scale(0.96); filter: blur(8px); }
          to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes revealLeft {
          from { opacity: 0; transform: translateX(-50px); filter: blur(8px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        @keyframes revealRight {
          from { opacity: 0; transform: translateX(50px); filter: blur(8px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        @keyframes revealScale {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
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
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes float3 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          50% { transform: translateX(6px); }
          75% { transform: translateX(-3px); }
        }
        @keyframes successPop {
          0% { transform: scale(0.8); opacity: 0; }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes cartBounce {
          0% { transform: scale(1); }
          30% { transform: scale(1.2) rotate(-5deg); }
          60% { transform: scale(0.95) rotate(3deg); }
          100% { transform: scale(1) rotate(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmerBg {
          0% { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes borderRotate {
          from { --angle: 0deg; }
          to { --angle: 360deg; }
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
        .btn-glow-v2:active { transform: translateY(0) scale(0.98); }
        .btn-glow-v2:disabled {
          opacity: 0.5; cursor: not-allowed;
          background: rgba(255,255,255,0.05);
          box-shadow: none;
          transform: none !important;
        }

        .size-chip-ultra {
          padding: 14px 22px;
          border-radius: 14px;
          font-weight: 700;
          font-size: 14px;
          border: 1.5px solid rgba(255, 255, 255, 0.06);
          background: rgba(255,255,255,0.02);
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
          font-family: 'Space Grotesk', sans-serif;
          text-align: center;
          min-width: 56px;
        }
        .size-chip-ultra:hover:not(.active) {
          background: rgba(255,255,255,0.08);
          color: #fff;
          border-color: rgba(255,255,255,0.15);
          transform: translateY(-2px);
        }
        .size-chip-ultra.active {
          background: linear-gradient(135deg, #ff6b00, #ff3d00);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 8px 25px rgba(255, 107, 0, 0.35);
          transform: scale(1.05);
        }

        .color-dot-ultra {
          width: 36px; height: 36px;
          border-radius: 12px;
          border: 2px solid rgba(255,255,255,0.08);
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
        }
        .color-dot-ultra:hover {
          transform: scale(1.15);
          border-color: rgba(255,255,255,0.3);
        }

        .qty-btn-ultra {
          width: 48px; height: 48px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          color: #fff;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: inherit;
        }
        .qty-btn-ultra:hover {
          background: rgba(255,107,0,0.15);
          border-color: rgba(255,107,0,0.3);
          transform: scale(1.08);
        }
        .qty-btn-ultra:active { transform: scale(0.95); }

        .toast-ultra {
          position: fixed;
          bottom: 30px; right: 30px;
          background: linear-gradient(135deg, #0f172a, #1e293b);
          border: 1px solid rgba(255,107,0,0.3);
          color: #fff;
          padding: 20px 30px;
          border-radius: 20px;
          font-weight: 700; font-size: 15px;
          box-shadow: 0 25px 50px rgba(0,0,0,0.5), 0 0 30px rgba(255,107,0,0.1);
          z-index: 1000;
          animation: successPop 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          backdrop-filter: blur(20px);
          display: flex; align-items: center; gap: 10px;
        }

        .image-zoom-container {
          overflow: hidden;
          border-radius: 28px;
          cursor: zoom-in;
        }
        .image-zoom-container.zoomed {
          cursor: zoom-out;
        }

        .tab-btn {
          padding: 10px 20px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          border: 1px solid rgba(255,255,255,0.04);
          background: rgba(255,255,255,0.02);
          color: #64748b;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: inherit;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .tab-btn.active {
          background: rgba(255,107,0,0.1);
          color: #ff6b00;
          border-color: rgba(255,107,0,0.2);
        }
        .tab-btn:hover:not(.active) {
          background: rgba(255,255,255,0.05);
          color: #94a3b8;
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

        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #050508; }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #ff6b00, #ff3d00);
          border-radius: 10px;
        }

        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: 1fr !important; }
          .detail-image-section { height: 400px !important; }
        }
      `}</style>

      {/* ═══ NOISE ═══ */}
      <div className="noise-overlay" />

      {/* ═══ AMBIENT BACKGROUND ═══ */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '5%', right: '10%',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.06) 0%, transparent 70%)',
          filter: 'blur(80px)', animation: 'float3 20s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', left: '5%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)',
          filter: 'blur(80px)', animation: 'float3 25s ease-in-out infinite reverse',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.008) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.008) 1px, transparent 1px)
          `,
          backgroundSize: '70px 70px', opacity: 0.5,
        }} />
      </div>

      {/* ═══ NAVBAR ═══ */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrollY > 50 ? 'rgba(5,5,8,0.9)' : 'rgba(5,5,8,0.5)',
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
              fontStyle: 'italic', fontFamily: "'Space Grotesk', sans-serif",
            }}>K</span>
          </div>
          <div>
            <h1 style={{
              fontSize: '26px', fontWeight: '900', letterSpacing: '-0.5px',
              margin: 0, fontFamily: "'Space Grotesk', sans-serif",
            }}>
              Kick<span style={{
                background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Vault</span>
            </h1>
            <span style={{
              fontSize: '9px', color: '#64748b', fontWeight: '700',
              textTransform: 'uppercase', letterSpacing: '3px',
            }}>PRODUCT DETAILS</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <button onClick={() => navigate('/shop')} style={{
            background: 'rgba(255,255,255,0.04)', color: '#fff',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '12px 24px', borderRadius: '14px',
            fontWeight: '700', cursor: 'pointer', fontSize: '14px',
            fontFamily: 'inherit', transition: 'all 0.3s',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}
            onMouseOver={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
            }}
          >← Back to Shop</button>

          {localStorage.getItem('token') && (
            <button onClick={() => navigate('/cart')} style={{
              background: 'rgba(255,255,255,0.04)', color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              padding: '12px 22px', borderRadius: '14px',
              fontWeight: '700', cursor: 'pointer', fontSize: '14px',
              fontFamily: 'inherit', transition: 'all 0.3s',
              animation: addedAnimation ? 'cartBounce 0.5s ease' : 'none',
            }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
            >🛒 Cart</button>
          )}
        </div>
      </nav>

      {/* ═══ TOAST ═══ */}
      {cartMsg && <div className="toast-ultra">{cartMsg}</div>}

      {/* ═══ MAIN CONTENT ═══ */}
      <div style={{
        maxWidth: '1400px', margin: '0 auto',
        padding: '40px 40px 80px',
        position: 'relative', zIndex: 1,
      }}>

        {/* LOADING */}
        {loading ? (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: '150px 0', gap: '24px',
          }}>
            <div style={{
              width: '56px', height: '56px',
              border: '3px solid rgba(255,255,255,0.05)',
              borderTop: '3px solid #ff6b00',
              borderRadius: '50%', animation: 'spin 0.8s linear infinite',
            }} />
            <span style={{
              fontSize: '14px', color: '#64748b', fontWeight: '700',
              letterSpacing: '3px', textTransform: 'uppercase',
            }}>LOADING ASSET...</span>
          </div>

        /* NOT FOUND */
        ) : !product ? (
          <div style={{
            textAlign: 'center', padding: '120px 0',
            animation: 'revealUp 0.6s ease',
          }}>
            <span style={{ fontSize: '64px', display: 'block', marginBottom: '24px' }}>🔍</span>
            <h2 style={{
              fontSize: '28px', fontWeight: '900', color: '#fff',
              margin: '0 0 12px 0', fontFamily: "'Space Grotesk', sans-serif",
            }}>Asset Not Found</h2>
            <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '30px' }}>
              This product may have been removed from the vault.
            </p>
            <button onClick={() => navigate('/shop')} className="btn-glow-v2" style={{
              color: '#fff', border: 'none', padding: '16px 36px',
              borderRadius: '16px', fontWeight: '800', fontSize: '15px',
              cursor: 'pointer', fontFamily: 'inherit',
            }}>← Back to Vault</button>
          </div>

        /* PRODUCT DETAIL */
        ) : (
          <>
            {/* Breadcrumb */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              marginBottom: '32px', fontSize: '13px',
              opacity: heroLoaded ? 1 : 0,
              transform: heroLoaded ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.6s ease 0.1s',
            }}>
              <span
                style={{ color: '#64748b', cursor: 'pointer', fontWeight: '600', transition: 'color 0.2s' }}
                onClick={() => navigate('/shop')}
                onMouseOver={e => e.currentTarget.style.color = '#ff6b00'}
                onMouseOut={e => e.currentTarget.style.color = '#64748b'}
              >Vault</span>
              <span style={{ color: '#334155' }}>›</span>
              <span style={{ color: '#64748b', fontWeight: '600' }}>{product.category}</span>
              <span style={{ color: '#334155' }}>›</span>
              <span style={{ color: '#fff', fontWeight: '700' }}>{product.name}</span>
            </div>

            {/* PRODUCT GRID */}
            <div className="detail-grid" style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '50px',
              alignItems: 'start',
            }}>

              {/* ═══ LEFT: IMAGE ═══ */}
              <div style={{
                opacity: heroLoaded ? 1 : 0,
                transform: heroLoaded ? 'translateX(0)' : 'translateX(-40px)',
                transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s',
              }}>
                <div
                  ref={imageRef}
                  className={`image-zoom-container ${imageZoom ? 'zoomed' : ''}`}
                  onClick={() => setImageZoom(!imageZoom)}
                  onMouseMove={handleImageMouse}
                  onMouseLeave={() => setImageZoom(false)}
                  style={{
                    position: 'relative',
                    height: '560px',
                    background: 'rgba(15,20,35,0.6)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: '28px',
                    overflow: 'hidden',
                  }}
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{
                        width: '100%', height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                        transform: imageZoom
                          ? `scale(2)`
                          : 'scale(1)',
                        transformOrigin: imageZoom
                          ? `${mousePos.x}% ${mousePos.y}%`
                          : 'center center',
                      }}
                    />
                  ) : (
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      height: '100%', fontSize: '80px', opacity: 0.2,
                    }}>👟</div>
                  )}

                  {/* Category Badge */}
                  <span style={{
                    position: 'absolute', top: '24px', left: '24px',
                    background: 'rgba(5,5,8,0.7)', backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff', padding: '8px 18px', borderRadius: '14px',
                    fontSize: '12px', fontWeight: '800',
                    textTransform: 'uppercase', letterSpacing: '1.5px',
                    zIndex: 3,
                  }}>{product.category}</span>

                  {/* Zoom hint */}
                  <div style={{
                    position: 'absolute', bottom: '24px', right: '24px',
                    background: 'rgba(5,5,8,0.6)', backdropFilter: 'blur(10px)',
                    padding: '8px 14px', borderRadius: '10px',
                    fontSize: '11px', color: '#94a3b8', fontWeight: '700',
                    border: '1px solid rgba(255,255,255,0.06)',
                    zIndex: 3, letterSpacing: '0.5px',
                  }}>
                    🔍 {imageZoom ? 'Click to reset' : 'Click to zoom'}
                  </div>
                </div>

                {/* Thumbnail strip (visual only) */}
                <div style={{
                  display: 'flex', gap: '12px', marginTop: '16px',
                }}>
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} style={{
                      flex: 1, height: '80px', borderRadius: '16px',
                      border: i === 0
                        ? '2px solid rgba(255,107,0,0.4)'
                        : '1px solid rgba(255,255,255,0.04)',
                      background: 'rgba(15,20,35,0.4)',
                      overflow: 'hidden', cursor: 'pointer',
                      transition: 'all 0.3s',
                      opacity: i === 0 ? 1 : 0.4,
                    }}
                      onMouseOver={e => { if (i !== 0) e.currentTarget.style.opacity = '0.7'; }}
                      onMouseOut={e => { if (i !== 0) e.currentTarget.style.opacity = '0.4'; }}
                    >
                      {product.imageUrl && i === 0 ? (
                        <img src={product.imageUrl} alt="" style={{
                          width: '100%', height: '100%', objectFit: 'cover',
                        }} />
                      ) : (
                        <div style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          height: '100%', fontSize: '20px', opacity: 0.3,
                        }}>📷</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ═══ RIGHT: PRODUCT INFO ═══ */}
              <div style={{
                display: 'flex', flexDirection: 'column', gap: '28px',
                opacity: heroLoaded ? 1 : 0,
                transform: heroLoaded ? 'translateX(0)' : 'translateX(40px)',
                transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s',
              }}>

                {/* Title & Status */}
                <div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    marginBottom: '12px',
                  }}>
                    <span style={{
                      fontSize: '11px', fontWeight: '800',
                      padding: '5px 14px', borderRadius: '10px',
                      textTransform: 'uppercase', letterSpacing: '1px',
                      backgroundColor: product.stockQuantity > 0
                        ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)',
                      color: product.stockQuantity > 0 ? '#4ade80' : '#f87171',
                      border: `1px solid ${product.stockQuantity > 0
                        ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)'}`,
                    }}>
                      {product.stockQuantity > 0
                        ? `✓ ${product.stockQuantity} In Vault`
                        : '✕ Vault Depleted'}
                    </span>
                  </div>

                  <h2 style={{
                    fontSize: '38px', fontWeight: '900', margin: '0 0 8px 0',
                    fontFamily: "'Space Grotesk', sans-serif",
                    letterSpacing: '-1.5px', lineHeight: 1.1, color: '#fff',
                  }}>{product.name}</h2>

                  <span style={{
                    fontSize: '12px', color: '#64748b', fontWeight: '700',
                    textTransform: 'uppercase', letterSpacing: '2px',
                  }}>{product.category} Collection</span>
                </div>

                {/* Price */}
                <div className="kv-product-price" style={{
                  padding: '24px 28px', borderRadius: '22px',
                  background: 'linear-gradient(135deg, rgba(255,107,0,0.08), rgba(255,61,0,0.03))',
                  border: '1px solid rgba(255,107,0,0.15)',
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div>
                    <span style={{
                      fontSize: '11px', color: '#94a3b8', fontWeight: '700',
                      textTransform: 'uppercase', letterSpacing: '1.5px',
                      display: 'block', marginBottom: '4px',
                    }}>Vault Price</span>
                    <span style={{
                      fontSize: '36px', fontWeight: '900',
                      fontFamily: "'Space Grotesk', sans-serif",
                      background: 'linear-gradient(135deg, #ff6b00, #ff3d00)',
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                      letterSpacing: '-1px',
                    }}>Rs. {product.price?.toLocaleString()}</span>
                  </div>
                  <div style={{
                    background: 'rgba(255,107,0,0.1)',
                    padding: '10px 18px', borderRadius: '14px',
                    border: '1px solid rgba(255,107,0,0.2)',
                  }}>
                    <span style={{ fontSize: '12px', color: '#ff6b00', fontWeight: '800' }}>
                      🔒 Authenticated
                    </span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="kv-product-tabs" style={{
                  display: 'flex', gap: '10px',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  paddingBottom: '16px',
                }}>
                  {['details', 'shipping', 'reviews'].map(tab => (
                    <button
                      key={tab}
                      className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab === 'details' ? '📋 Details' : tab === 'shipping' ? '🚚 Shipping' : '⭐ Reviews'}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="kv-product-tab-content" style={{ animation: 'slideDown 0.3s ease' }}>
                  {activeTab === 'details' && (
                    <p style={{
                      color: '#94a3b8', fontSize: '15px', lineHeight: 1.7,
                      margin: 0, fontWeight: '400',
                    }}>{product.description || 'No description available for this vault asset.'}</p>
                  )}
                  {activeTab === 'shipping' && (
                    <div style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.8 }}>
                      <p style={{ margin: '0 0 8px 0' }}>📦 Free shipping on orders over Rs. 10,000</p>
                      <p style={{ margin: '0 0 8px 0' }}>🚀 Express delivery: 1-3 business days</p>
                      <p style={{ margin: 0 }}>🔄 30-day return policy</p>
                    </div>
                  )}
                  {activeTab === 'reviews' && (
                    <div style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>
                      <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>⭐</span>
                      No reviews yet for this asset.
                    </div>
                  )}
                </div>

                {/* Colors */}
                {colors.length > 0 && (
                  <div className="kv-product-colors">
                    <span style={{
                      fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                      textTransform: 'uppercase', letterSpacing: '1.5px',
                      display: 'block', marginBottom: '12px',
                    }}>🎨 Available Colors</span>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {colors.map(c => (
                        <span key={c} style={{
                          padding: '8px 18px', borderRadius: '12px',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#cbd5e1', fontSize: '13px', fontWeight: '700',
                        }}>{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {sizes.length > 0 && (
                  <div className="kv-product-sizes">
                    <span style={{
                      fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                      textTransform: 'uppercase', letterSpacing: '1.5px',
                      display: 'block', marginBottom: '12px',
                    }}>📐 Select Size</span>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {sizes.map(s => (
                        <button
                          key={s}
                          className={`size-chip-ultra ${selectedSize === s ? 'active' : ''}`}
                          onClick={() => setSelectedSize(s)}
                        >{s}</button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                {product.stockQuantity > 0 && (
                  <div className="kv-product-quantity">
                    <span style={{
                      fontSize: '12px', color: '#94a3b8', fontWeight: '700',
                      textTransform: 'uppercase', letterSpacing: '1.5px',
                      display: 'block', marginBottom: '12px',
                    }}>📦 Quantity</span>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '16px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      padding: '8px', borderRadius: '18px',
                      width: 'fit-content',
                    }}>
                      <button
                        className="qty-btn-ultra"
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      >−</button>
                      <span style={{
                        fontSize: '22px', fontWeight: '900', color: '#fff',
                        minWidth: '40px', textAlign: 'center',
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}>{quantity}</span>
                      <button
                        className="qty-btn-ultra"
                        onClick={() => setQuantity(q => Math.min(product.stockQuantity, q + 1))}
                      >+</button>
                    </div>
                  </div>
                )}

                {/* Add to Cart */}
                <div className="kv-product-actions" style={{ display: 'flex', gap: '14px', marginTop: '8px' }}>
                  <button
                    onClick={addToCart}
                    className="btn-glow-v2"
                    disabled={product.stockQuantity === 0}
                    style={{
                      flex: 1, color: '#fff', border: 'none',
                      padding: '20px', borderRadius: '18px',
                      fontWeight: '800', fontSize: '16px',
                      cursor: product.stockQuantity > 0 ? 'pointer' : 'not-allowed',
                      fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', gap: '10px',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {product.stockQuantity > 0 ? '🛒 Claim Allocation' : 'Vault Depleted'}
                  </button>

                  <button style={{
                    width: '64px', height: '64px', borderRadius: '18px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    fontSize: '22px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.3s',
                  }}
                    onMouseOver={e => {
                      e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
                      e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                    }}
                  >♡</button>
                </div>

                {/* Trust Badges */}
                <div className="kv-product-trust" style={{
                  display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px', marginTop: '8px',
                }}>
                  {[
                    { icon: '🔒', text: '100% Authentic' },
                    { icon: '🚀', text: 'Fast Delivery' },
                    { icon: '🔄', text: '30-Day Returns' },
                  ].map((badge, i) => (
                    <div key={i} style={{
                      padding: '16px', borderRadius: '16px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      textAlign: 'center',
                    }}>
                      <span style={{ fontSize: '20px', display: 'block', marginBottom: '6px' }}>{badge.icon}</span>
                      <span style={{
                        fontSize: '11px', color: '#64748b', fontWeight: '700',
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                      }}>{badge.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ═══ FOOTER ═══ */}
      <footer style={{
        background: '#030305',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        padding: '40px 60px 25px', position: 'relative', zIndex: 1,
      }}>
        <div style={{
          maxWidth: '1400px', margin: '0 auto',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', flexWrap: 'wrap', gap: '16px',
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

export default ProductDetail;