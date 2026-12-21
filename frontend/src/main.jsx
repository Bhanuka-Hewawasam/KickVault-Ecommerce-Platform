import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './kickvault/editorial-theme.css';
import './kickvault/storefront-layout.css';
import './kickvault/purchase-experience.css';
import './kickvault/admin-workspace.css';
import './kickvault/customer-experience.css';
import './kickvault/admin-shell-polish.css';
import './kickvault/account-flow-polish.css';
import './kickvault/checkout-order-polish.css';
import './kickvault/storefront-editorial-polish.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
