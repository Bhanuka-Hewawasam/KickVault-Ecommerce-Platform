import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminSalesReport() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('monthly'); // 'daily' | 'monthly'

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders/all');
      setOrders(res.data.length > 0 ? res.data : mockOrders);
    } catch {
      setOrders(mockOrders);
    } finally {
      setLoading(false);
    }
  };

  // ── Aggregate helpers ──
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const monthlySales = () => {
    const map = {};
    orders.forEach(o => {
      if (o.status === 'CANCELLED') return;
      const d = new Date(o.createdAt || Date.now());
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      map[key] = (map[key] || 0) + (o.totalAmount || 0);
    });
    return Object.entries(map).slice(-6).map(([label, value]) => ({ label, value }));
  };

  const dailySales = () => {
    const map = {};
    orders.forEach(o => {
      if (o.status === 'CANCELLED') return;
      const d = new Date(o.createdAt || Date.now());
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      map[key] = (map[key] || 0) + (o.totalAmount || 0);
    });
    return Object.entries(map).slice(-10).map(([label, value]) => ({ label, value }));
  };

  const totalRevenue = orders
    .filter(o => o.status !== 'CANCELLED')
    .reduce((s, o) => s + (o.totalAmount || 0), 0);

  const totalOrders = orders.filter(o => o.status !== 'CANCELLED').length;
  const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const cancelRate = orders.length > 0
    ? Math.round((orders.filter(o => o.status === 'CANCELLED').length / orders.length) * 100)
    : 0;

  const chartData = view === 'monthly' ? monthlySales() : dailySales();
  const maxVal = Math.max(...chartData.map(d => d.value), 1);

  // Top products from order items
  const productSales = {};
  orders.forEach(o => {
    if (o.status === 'CANCELLED') return;
    (o.orderItems || o.items || []).forEach(item => {
      const name = item.product?.name || item.productName || 'Unknown';
      productSales[name] = (productSales[name] || 0) + (item.quantity || 1);
    });
  });
  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // Status breakdown
  const statusCount = {};
  orders.forEach(o => {
    statusCount[o.status] = (statusCount[o.status] || 0) + 1;
  });

  if (loading) return <div style={styles.loadingBox}>Loading sales data...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Sales Report</h2>
          <p style={styles.sub}>Overview of KickVault revenue & performance</p>
        </div>
      </div>

      {/* Summary cards */}
      <div style={styles.summaryGrid}>
        {[
          { label: 'Total Revenue', value: `Rs. ${totalRevenue.toLocaleString()}`, icon: '💰', color: '#059669', bg: 'rgba(16,185,129,0.10)' },
          { label: 'Completed Orders', value: totalOrders, icon: '✅', color: '#7c3aed', bg: 'rgba(124,58,237,0.10)' },
          { label: 'Avg. Order Value', value: `Rs. ${avgOrder.toLocaleString()}`, icon: '📊', color: '#2563eb', bg: 'rgba(37,99,235,0.10)' },
          { label: 'Cancellation Rate', value: `${cancelRate}%`, icon: '❌', color: '#dc2626', bg: 'rgba(220,38,38,0.10)' },
        ].map((card, i) => (
          <div key={i} style={styles.summaryCard}>
            <div style={{ ...styles.cardIcon, background: card.bg, color: card.color }}>{card.icon}</div>
            <div style={{ ...styles.cardValue, color: card.color }}>{card.value}</div>
            <div style={styles.cardLabel}>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div style={styles.chartCard}>
        <div style={styles.chartHeader}>
          <h3 style={styles.cardTitle}>📈 Revenue Trend</h3>
          <div style={styles.toggleRow}>
            <button
              onClick={() => setView('daily')}
              style={{ ...styles.toggleBtn, ...(view === 'daily' ? styles.toggleActive : {}) }}
            >Daily</button>
            <button
              onClick={() => setView('monthly')}
              style={{ ...styles.toggleBtn, ...(view === 'monthly' ? styles.toggleActive : {}) }}
            >Monthly</button>
          </div>
        </div>

        {chartData.length === 0 ? (
          <p style={styles.emptyChart}>No sales data available.</p>
        ) : (
          <div style={styles.barChart}>
            {chartData.map((d, i) => (
              <div key={i} style={styles.barGroup}>
                <div style={styles.barAmountLabel}>Rs. {(d.value / 1000).toFixed(0)}k</div>
                <div style={styles.barWrap}>
                  <div
                    style={{
                      ...styles.bar,
                      height: `${Math.max((d.value / maxVal) * 180, 8)}px`,
                      background: i % 2 === 0
                        ? 'linear-gradient(180deg, #7c3aed, #4f46e5)'
                        : 'linear-gradient(180deg, #06b6d4, #0284c7)',
                    }}
                  />
                </div>
                <div style={styles.barLabel}>{d.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom row */}
      <div style={styles.bottomGrid}>

        {/* Top Products */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>🏆 Best Selling Products</h3>
          {topProducts.length === 0 ? (
            <p style={styles.emptyChart}>No product data yet.</p>
          ) : (
            <div style={styles.rankList}>
              {topProducts.map((p, i) => (
                <div key={i} style={styles.rankRow}>
                  <div style={{ ...styles.rankNum, background: i === 0 ? '#fef3c7' : i === 1 ? '#f1f5f9' : '#fff7ed', color: i === 0 ? '#d97706' : '#64748b' }}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </div>
                  <div style={styles.rankName}>{p.name}</div>
                  <div style={styles.rankCount}>{p.count} sold</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status Breakdown */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📋 Order Status Breakdown</h3>
          <div style={styles.statusBreakdown}>
            {Object.entries(statusCount).map(([status, count], i) => {
              const colors = {
                DELIVERED: '#059669', PROCESSING: '#2563eb',
                PENDING: '#d97706', SHIPPED: '#7c3aed', CANCELLED: '#dc2626',
              };
              const pct = Math.round((count / orders.length) * 100);
              return (
                <div key={i} style={styles.statusRow}>
                  <div style={styles.statusLeft}>
                    <span style={{ ...styles.statusDot, background: colors[status] || '#94a3b8' }} />
                    <span style={styles.statusName}>{status}</span>
                  </div>
                  <div style={styles.statusBarWrap}>
                    <div style={{ ...styles.statusBar, width: `${pct}%`, background: colors[status] || '#94a3b8' }} />
                  </div>
                  <div style={styles.statusCount}>{count} ({pct}%)</div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

// Mock orders with dates for chart rendering
const mockOrders = [
  { id: 101, totalAmount: 24990, status: 'DELIVERED', createdAt: '2024-04-10', orderItems: [{ product: { name: 'Nike Air Max 270' }, quantity: 2 }] },
  { id: 102, totalAmount: 35990, status: 'DELIVERED', createdAt: '2024-04-22', orderItems: [{ product: { name: 'Adidas Ultraboost' }, quantity: 1 }] },
  { id: 103, totalAmount: 12990, status: 'PENDING', createdAt: '2024-05-05', orderItems: [] },
  { id: 104, totalAmount: 15990, status: 'SHIPPED', createdAt: '2024-05-18', orderItems: [{ product: { name: 'Nike Air Max 270' }, quantity: 1 }] },
  { id: 105, totalAmount: 8990, status: 'CANCELLED', createdAt: '2024-05-20', orderItems: [] },
  { id: 106, totalAmount: 22990, status: 'DELIVERED', createdAt: '2024-06-02', orderItems: [{ product: { name: 'Puma Suede Classic' }, quantity: 2 }] },
  { id: 107, totalAmount: 18500, status: 'PROCESSING', createdAt: '2024-06-08', orderItems: [{ product: { name: 'Nike Air Max 270' }, quantity: 1 }] },
  { id: 108, totalAmount: 41990, status: 'DELIVERED', createdAt: '2024-06-11', orderItems: [{ product: { name: 'Adidas Ultraboost' }, quantity: 1 }] },
];

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px' },
  loadingBox: { padding: '60px', textAlign: 'center', color: '#64748b', background: 'white', borderRadius: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { margin: 0, fontSize: '22px', fontWeight: '800', color: '#0f172a' },
  sub: { margin: '4px 0 0', color: '#64748b', fontSize: '13px' },
  summaryGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px',
  },
  summaryCard: {
    background: 'white', borderRadius: '18px', padding: '20px',
    boxShadow: '0 4px 16px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
    display: 'flex', flexDirection: 'column', gap: '6px',
  },
  cardIcon: { width: '42px', height: '42px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' },
  cardValue: { fontSize: '22px', fontWeight: '800', letterSpacing: '-0.5px' },
  cardLabel: { fontSize: '12px', color: '#64748b', fontWeight: '600' },
  chartCard: {
    background: 'white', borderRadius: '20px', padding: '22px',
    boxShadow: '0 4px 20px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  cardTitle: { margin: 0, fontSize: '16px', fontWeight: '800', color: '#0f172a' },
  toggleRow: { display: 'flex', gap: '6px' },
  toggleBtn: {
    padding: '8px 16px', borderRadius: '10px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontSize: '13px', fontWeight: '700', color: '#64748b',
  },
  toggleActive: {
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color: 'white', border: '1px solid #7c3aed',
  },
  barChart: { display: 'flex', alignItems: 'flex-end', gap: '12px', height: '220px', padding: '0 4px' },
  barGroup: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', minWidth: 0 },
  barAmountLabel: { fontSize: '10px', color: '#94a3b8', fontWeight: '700', whiteSpace: 'nowrap' },
  barWrap: { flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' },
  bar: { width: '100%', maxWidth: '48px', borderRadius: '8px 8px 0 0', transition: 'height 0.6s ease', minHeight: '4px' },
  barLabel: { fontSize: '11px', color: '#64748b', fontWeight: '600', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' },
  emptyChart: { color: '#94a3b8', textAlign: 'center', padding: '30px 0', fontSize: '14px' },
  bottomGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  card: {
    background: 'white', borderRadius: '20px', padding: '22px',
    boxShadow: '0 4px 20px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  rankList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  rankRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '12px', background: '#fafbff' },
  rankNum: { width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '800', flexShrink: 0 },
  rankName: { flex: 1, fontSize: '13px', fontWeight: '700', color: '#0f172a' },
  rankCount: { fontSize: '12px', fontWeight: '800', color: '#7c3aed' },
  statusBreakdown: { display: 'flex', flexDirection: 'column', gap: '14px' },
  statusRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  statusLeft: { display: 'flex', alignItems: 'center', gap: '8px', width: '120px', flexShrink: 0 },
  statusDot: { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  statusName: { fontSize: '12px', fontWeight: '700', color: '#334155' },
  statusBarWrap: { flex: 1, height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' },
  statusBar: { height: '100%', borderRadius: '999px', transition: 'width 0.6s ease' },
  statusCount: { fontSize: '12px', fontWeight: '700', color: '#64748b', width: '70px', textAlign: 'right' },
};

export default AdminSalesReport;