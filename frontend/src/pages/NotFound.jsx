import { Link } from 'react-router-dom';

function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="kv-not-found" aria-labelledby="not-found-title">
      <section className="kv-not-found-card empty-panel glass-card reveal-up" style={{ marginTop: '80px' }}>
        <div className="kv-error-code" aria-hidden="true">404</div>
        <p className="kv-not-found-eyebrow">THE PAGE YOU REQUESTED ISN’T HERE</p>
        <h2 id="not-found-title">Page not found</h2>
        <p>The page you are looking for does not exist or has been moved.</p>
        <Link to="/shop" className="nav-btn" aria-label="Return to the KickVault shop">Back to Shop</Link>
      </section>
    </main>
  );
}

export default NotFound;
