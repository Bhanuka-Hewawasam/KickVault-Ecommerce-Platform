import { useNavigate } from 'react-router-dom';

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="kv-not-found">
      <section className="kv-not-found-card empty-panel glass-card reveal-up" style={{ marginTop: '80px' }}>
        <div className="kv-error-code" aria-hidden="true">404</div>
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist or has been moved.</p>
        <button onClick={() => navigate('/shop')} className="nav-btn">Back to Shop</button>
      </section>
    </main>
  );
}

export default NotFound;
