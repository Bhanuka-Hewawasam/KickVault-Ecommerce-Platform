import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminCustomers from './AdminCustomers';
import AdminSalesReport from './AdminSalesReport';


function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [adminEmail, setAdminEmail] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    const email = localStorage.getItem('email');
    if (role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    setAdminEmail(email || 'Admin');
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const tabs = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'products', label: 'Products', icon: '👟' },
    { key: 'orders', label: 'Orders', icon: '🛒' },
    { key: 'customers', label: 'Customers', icon: '👤' },
    { key: 'sales', label: 'Sales Report', icon: '📈' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <AdminDashboard />;
      case 'products': return <AdminProducts />;
      case 'orders': return <AdminOrders />;
      case 'customers': return <AdminCustomers />;
      case 'sales': return <AdminSalesReport />;
      default: return <AdminDashboard />;
    }
  };

  return (
    <div className="kv-admin kv-admin-shell" style={styles.root}>
      {/* Sidebar */}
      <aside className="kv-admin-sidebar" style={{ ...styles.sidebar, width: sidebarOpen ? '240px' : '70px' }}>
        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.brandIcon}>👟</div>
          {sidebarOpen && (
            <div>
              <div style={styles.brandName}>KickVault</div>
              <div style={styles.brandSub}>Admin Panel</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav id="kickvault-admin-navigation" className="kv-admin-navigation" aria-label="Admin sections" style={styles.nav}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                ...styles.navBtn,
                ...(activeTab === tab.key ? styles.navBtnActive : {}),
              }}
              title={!sidebarOpen ? tab.label : ''}
            >
              <span style={styles.navIcon}>{tab.icon}</span>
              {sidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div style={styles.sidebarBottom}>
          {sidebarOpen && (
            <div style={styles.adminInfo}>
              <div style={styles.adminAvatar}>A</div>
              <div>
                <div style={styles.adminEmail}>{adminEmail}</div>
                <div style={styles.adminRole}>Administrator</div>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={styles.logoutBtn} title="Logout">
            <span>🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={styles.main}>
        {/* Top bar */}
        <header className="kv-admin-topbar" style={styles.topbar}>
          <div style={styles.topbarLeft}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} aria-label={sidebarOpen ? "Collapse admin navigation" : "Expand admin navigation"} aria-expanded={sidebarOpen} aria-controls="kickvault-admin-navigation" style={styles.menuBtn}>
              {sidebarOpen ? '◀' : '▶'}
            </button>
            <div>
              <h2 style={styles.pageTitle}>
                {tabs.find(t => t.key === activeTab)?.icon}{' '}
                {tabs.find(t => t.key === activeTab)?.label}
              </h2>
            </div>
          </div>
          <div style={styles.topbarRight}>
            <span style={styles.dateText}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Content */}
        <div className="kv-admin-content" style={styles.content}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    background: '#eef2ff',
    fontFamily: "'Inter', system-ui, sans-serif",
  },
  sidebar: {
    background: '#0f172a',
    display: 'flex',
    flexDirection: 'column',
    padding: '0',
    position: 'sticky',
    top: 0,
    height: '100vh',
    transition: 'width 0.25s ease',
    overflow: 'hidden',
    flexShrink: 0,
    zIndex: 20,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '20px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  brandIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    flexShrink: 0,
  },
  brandName: {
    color: '#fff',
    fontWeight: '800',
    fontSize: '16px',
    whiteSpace: 'nowrap',
  },
  brandSub: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: '11px',
    whiteSpace: 'nowrap',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '16px 10px',
    flex: 1,
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 12px',
    borderRadius: '12px',
    border: 'none',
    background: 'transparent',
    color: 'rgba(255,255,255,0.58)',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    textAlign: 'left',
    transition: 'all 0.18s ease',
    whiteSpace: 'nowrap',
  },
  navBtnActive: {
    background: 'linear-gradient(135deg, rgba(124,58,237,0.30), rgba(6,182,212,0.20))',
    color: '#fff',
    border: '1px solid rgba(124,58,237,0.35)',
  },
  navIcon: {
    fontSize: '18px',
    flexShrink: 0,
    width: '22px',
    textAlign: 'center',
  },
  sidebarBottom: {
    padding: '12px 10px 16px',
    borderTop: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  adminInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 8px',
  },
  adminAvatar: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: '800',
    fontSize: '14px',
    flexShrink: 0,
  },
  adminEmail: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: '12px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '140px',
  },
  adminRole: {
    color: 'rgba(255,255,255,0.40)',
    fontSize: '11px',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '12px',
    border: 'none',
    background: 'rgba(239,68,68,0.12)',
    color: '#fca5a5',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    width: '100%',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  topbar: {
    background: 'rgba(255,255,255,0.85)',
    backdropFilter: 'blur(18px)',
    borderBottom: '1px solid rgba(148,163,184,0.18)',
    padding: '14px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  topbarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  menuBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: '1px solid rgba(148,163,184,0.28)',
    background: 'white',
    cursor: 'pointer',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: '-0.5px',
  },
  topbarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  dateText: {
    color: '#64748b',
    fontSize: '13px',
    fontWeight: '500',
  },
  content: {
    padding: '28px',
    flex: 1,
  },
};

export default AdminPanel;