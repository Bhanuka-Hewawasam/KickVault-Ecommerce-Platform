import { useNavigate } from 'react-router-dom';

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="shop-page">
      <section className="empty-panel glass-card reveal-up" style={{ marginTop: '80px' }}>
        <div className="empty-icon">🧭</div>
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist or has been moved.</p>
        <button onClick={() => navigate('/shop')} className="nav-btn">Back to Shop</button>
      </section>
    </main>
  );
}

export default NotFound;
