// src/pages/OAuth2Redirect.jsx
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function OAuth2Redirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');
    const role = searchParams.get('role');
    const userId = searchParams.get('userId');

    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('email', email);
      localStorage.setItem('role', role);
      localStorage.setItem('userId', userId);

      if (role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/shop');
      }
    } else {
      navigate('/login');
    }
  }, [navigate, searchParams]);

  return (
    <div className="kv-oauth-redirect" role="status" aria-live="polite" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#050508', color: '#fff',
      fontSize: '18px', gap: '12px'
    }}>
      <div className="kv-oauth-spinner" aria-hidden="true" style={{
        width: '24px', height: '24px',
        border: '3px solid rgba(255,107,0,0.3)',
        borderTop: '3px solid #ff6b00',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      Redirecting...
    </div>
  );
}

export default OAuth2Redirect;