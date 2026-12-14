import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0, customers: 0 });
  const [lowStock, setLowStock] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const { data } = await API.get('/admin/stats');
      setStats({
        products: data.products,
        orders: data.orders,
        revenue: Number(data.revenue) || 0,
        customers: data.customers,
      });
      setLowStock(data.lowStock || []);
      setRecentOrders(data.recentOrders || []);
      setTopProducts(data.topProducts || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Could not load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statCards = [
    { label: 'Total Products', value: stats.products, icon: '👟', color: '#7c3aed', bg: 'rgba(124,58,237,0.10)' },
    { label: 'Total Orders', value: stats.orders, icon: '🛒', color: '#06b6d4', bg: 'rgba(6,182,212,0.10)' },
    { label: 'Revenue', value: `Rs. ${stats.revenue.toLocaleString()}`, icon: '💰', color: '#10b981', bg: 'rgba(16,185,129,0.10)' },
    { label: 'Customers', value: stats.customers, icon: '👤', color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
  ];

  const statusColor = (status) => {
    const map = {
      PENDING: { color: '#d97706', bg: '#fef3c7' },
      CONFIRMED: { color: '#2563eb', bg: '#dbeafe' },
      SHIPPED: { color: '#7c3aed', bg: '#ede9fe' },
      DELIVERED: { color: '#059669', bg: '#d1fae5' },
      CANCELLED: { color: '#dc2626', bg: '#fee2e2' },
    };
    return map[status] || { color: '#64748b', bg: '#f1f5f9' };
  };

  const maxSales = Math.max(...topProducts.map(p => p.sales), 1);

  if (loading) {
    return (
      <div style={styles.loadingBox}>
        <div style={styles.spinner} />
        <p style={{ color: '#64748b', marginTop: '14px' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="kv-admin-page kv-admin-dashboard" style={styles.container}>

      {error && (
        <div style={{ ...styles.alertBanner, background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b' }}>
          <span style={styles.alertIcon}>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div style={styles.alertBanner}>
          <span style={styles.alertIcon}>⚠️</span>
          <div>
            <strong>Low Stock Alert!</strong>
            <span style={{ marginLeft: '8px', color: '#92400e' }}>
              {lowStock.length} product{lowStock.length > 1 ? 's' : ''} running low:&nbsp;
              {lowStock.map(p => p.name).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="statsGrid" style={styles.statsGrid}>
        {statCards.map((card, i) => (
          <div key={i} className="statCard" style={styles.statCard}>
            <div className="statIcon" style={{ ...styles.statIcon, background: card.bg, color: card.color }}>
              {card.icon}
            </div>
            <div>
              <div className="statValue" style={styles.statValue}>{card.value}</div>
              <div className="statLabel" style={styles.statLabel}>{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Row */}
      <div className="bottomGrid" style={styles.bottomGrid}>

        {/* Recent Orders */}
        <div className="card" style={styles.card}>
          <h3 className="cardTitle" style={styles.cardTitle}>🕐 Recent Orders</h3>
          {recentOrders.length === 0 ? (
            <p style={styles.empty}>No orders yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Order ID', 'Customer', 'Amount', 'Status'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, i) => {
                  const sc = statusColor(order.status);
                  return (
                    <tr key={order.id || i} style={i % 2 === 0 ? styles.trEven : {}}>
                      <td style={styles.td}>#{order.id}</td>
                      <td style={styles.td}>{order.userEmail || order.user?.email || 'N/A'}</td>
                      <td style={styles.td}>Rs. {(order.totalAmount || 0).toLocaleString()}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, color: sc.color, background: sc.bg }}>
                          {order.status || 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Top Selling Chart */}
        <div className="card" style={styles.card}>
          <h3 className="cardTitle" style={styles.cardTitle}>📈 Top Selling Products</h3>
          <div style={styles.chartArea}>
            {topProducts.length === 0 && <p style={styles.empty}>No sales yet.</p>}
            {topProducts.map((p, i) => (
              <div key={i} style={styles.chartRow}>
                <div style={styles.chartLabel}>{p.name}</div>
                <div className="chartBarWrap" style={styles.chartBarWrap}>
                  <div
                    style={{
                      ...styles.chartBar,
                      width: `${(p.sales / maxSales) * 100}%`,
                      background: i === 0
                        ? 'linear-gradient(90deg,#7c3aed,#06b6d4)'
                        : i === 1
                        ? 'linear-gradient(90deg,#06b6d4,#10b981)'
                        : 'linear-gradient(90deg,#f59e0b,#ef4444)',
                    }}
                  />
                </div>
                <div className="chartValue" style={styles.chartValue}>{p.sales}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '24px' },
  loadingBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 0' },
  spinner: {
    width: '40px', height: '40px', borderRadius: '50%',
    border: '3px solid #e2e8f0', borderTopColor: '#7c3aed',
    animation: 'spin 0.8s linear infinite',
  },
  alertBanner: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '14px 20px', borderRadius: '16px',
    background: '#fef3c7', border: '1px solid #fcd34d',
    color: '#92400e', fontWeight: '600', fontSize: '14px',
  },
  alertIcon: { fontSize: '22px' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '18px',
  },
  statCard: {
    background: 'white', borderRadius: '20px', padding: '22px',
    display: 'flex', alignItems: 'center', gap: '16px',
    boxShadow: '0 4px 20px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  statIcon: {
    width: '52px', height: '52px', borderRadius: '16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '24px', flexShrink: 0,
  },
  statValue: { fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' },
  statLabel: { fontSize: '13px', color: '#64748b', marginTop: '2px', fontWeight: '500' },
  bottomGrid: {
    display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px',
  },
  card: {
    background: 'white', borderRadius: '20px', padding: '22px',
    boxShadow: '0 4px 20px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  cardTitle: { margin: '0 0 18px', fontSize: '16px', fontWeight: '800', color: '#0f172a' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: {
    textAlign: 'left', padding: '8px 10px', color: '#64748b',
    fontWeight: '700', fontSize: '12px', borderBottom: '1px solid #f1f5f9',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  td: { padding: '10px', color: '#334155', verticalAlign: 'middle' },
  trEven: { background: '#f8fafc' },
  badge: {
    display: 'inline-block', padding: '4px 10px', borderRadius: '999px',
    fontSize: '11px', fontWeight: '800',
  },
  empty: { color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '20px 0' },
  chartArea: { display: 'flex', flexDirection: 'column', gap: '14px' },
  chartRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  chartLabel: { fontSize: '12px', color: '#475569', fontWeight: '600', width: '120px', flexShrink: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  chartBarWrap: { flex: 1, background: '#f1f5f9', borderRadius: '999px', height: '10px', overflow: 'hidden' },
  chartBar: { height: '100%', borderRadius: '999px', transition: 'width 0.6s ease' },
  chartValue: { fontSize: '12px', fontWeight: '800', color: '#7c3aed', width: '28px', textAlign: 'right' },
};

export default AdminDashboard;