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
    <main className="kv-oauth-redirect" role="status" aria-live="polite">
      <span className="kv-oauth-spinner" aria-hidden="true" />
      <span>Securing your session...</span>
    </main>
  );
}

export default OAuth2Redirect;