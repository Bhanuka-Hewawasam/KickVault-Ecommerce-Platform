import { useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const FLOW = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
const FINAL_STATUSES = ['DELIVERED', 'CANCELLED'];

// Statuses an order can be moved to from its current status (same rule as the backend).
const allowedStatuses = (current) => {
  if (FINAL_STATUSES.includes(current)) return [current];
  const index = FLOW.indexOf(current);
  return [...FLOW.slice(Math.max(index, 0)), 'CANCELLED'];
};

const statusStyle = (status) => {
  const map = {
    PENDING:    { color: '#d97706', bg: '#fef3c7', border: '#fcd34d' },
    CONFIRMED:  { color: '#2563eb', bg: '#dbeafe', border: '#93c5fd' },
    SHIPPED:    { color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd' },
    DELIVERED:  { color: '#059669', bg: '#d1fae5', border: '#6ee7b7' },
    CANCELLED:  { color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' },
  };
  return map[status] || { color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0' };
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get('/orders/all');
      setOrders(res.data);
    } catch (err) {
      showToast(`❌ ${err.response?.data?.message || 'Could not load orders'}`);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

 const updateStatus = async (orderId, newStatus) => {
   if (newStatus === 'CANCELLED' && !window.confirm(`Cancel order #${orderId}? Stock will be returned and this cannot be undone.`)) {
     return;
   }
   setUpdatingId(orderId);
   try {
    await API.put(`/orders/status/${orderId}`, { status: newStatus });
    showToast(`✅ Order #${orderId} → ${newStatus}`);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
   } catch (err) {
    showToast(`❌ ${err.response?.data?.message || `Failed to update Order #${orderId}`}`);
   }
  setUpdatingId(null);
};

  const printInvoice = (order) => {
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>Invoice #${order.id}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
        h1 { color: #7c3aed; } table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px 14px; border: 1px solid #e2e8f0; text-align: left; }
        th { background: #f8fafc; font-weight: 700; }
        .total { font-size: 18px; font-weight: 800; text-align: right; margin-top: 16px; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
      </style></head>
      <body>
        <h1>👟 KickVault</h1>
        <p><strong>Invoice #${order.id}</strong></p>
        <p>Customer: <strong>${order.userEmail || order.user?.email || 'N/A'}</strong></p>
        <p>Date: <strong>${new Date(order.createdAt || Date.now()).toLocaleDateString()}</strong></p>
        <p>Status: <span class="badge" style="background:#ede9fe;color:#7c3aed;">${order.status}</span></p>
        <table>
          <thead><tr><th>#</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
          <tbody>
            ${(order.orderItems || order.items || []).map((item, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${item.productName || item.product?.name || 'Product'}</td>
                <td>${item.quantity || 1}</td>
                <td>Rs. ${(item.product?.price || item.price || 0).toLocaleString()}</td>
                <td>Rs. ${((item.product?.price || item.price || 0) * (item.quantity || 1)).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p class="total">Total: Rs. ${(order.totalAmount || 0).toLocaleString()}</p>
        <script>window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === 'ALL' || o.status === filterStatus;
    const matchSearch = (o.userEmail || o.user?.email || '').toLowerCase().includes(search.toLowerCase())
      || String(o.id).includes(search);
    return matchStatus && matchSearch;
  });

  return (
    <div className="kv-admin-page kv-admin-orders" style={styles.container}>
      {toast && <div className="toast" style={styles.toast}>{toast}</div>}

      {/* Header */}
      <div className="header" style={styles.header}>
        <div>
          <h2 style={styles.title}>Order Management</h2>
          <p style={styles.sub}>{orders.length} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filtersRow" style={styles.filtersRow}>
        <div style={styles.searchWrap}>
          <span>🔍</span>
          <input
            style={styles.searchInput}
            placeholder="Search by order ID or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="statusTabs" style={styles.statusTabs}>
          {['ALL', ...STATUS_OPTIONS].map(s => {
            const sc = s !== 'ALL' ? statusStyle(s) : { color: '#475569', bg: 'white', border: '#e2e8f0' };
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  ...styles.statusTab,
                  background: filterStatus === s ? sc.bg : 'white',
                  color: filterStatus === s ? sc.color : '#64748b',
                  border: `1.5px solid ${filterStatus === s ? sc.border : '#e2e8f0'}`,
                  fontWeight: filterStatus === s ? '800' : '600',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders list */}
      {loading ? (
        <div style={styles.loadingBox}>Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div style={styles.emptyBox}>No orders found.</div>
      ) : (
        <div className="orderList" style={styles.orderList}>
          {filtered.map(order => {
            const sc = statusStyle(order.status);
            const isExpanded = expandedOrder === order.id;
            return (
              <div key={order.id} className="orderCard" style={styles.orderCard}>
                {/* Order row */}
                <div className="orderRow" style={styles.orderRow}>
                  <div style={styles.orderLeft}>
                    <div className="orderId" style={styles.orderId}>#{order.id}</div>
                    <div>
                      <div className="orderEmail" style={styles.orderEmail}>{order.userEmail || order.user?.email || 'N/A'}</div>
                      <div className="orderDate" style={styles.orderDate}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div style={styles.orderMid}>
                    <span style={{ ...styles.statusBadge, color: sc.color, background: sc.bg, border: `1px solid ${sc.border}` }}>
                      {order.status}
                    </span>
                  </div>

                  <div className="orderAmount" style={styles.orderAmount}>
                    Rs. {(order.totalAmount || 0).toLocaleString()}
                  </div>

                  <div style={styles.orderActions}>
                    {/* Status dropdown */}
                    <select
                      value={order.status}
                      onChange={e => updateStatus(order.id, e.target.value)}
                      disabled={updatingId === order.id || FINAL_STATUSES.includes(order.status)}
                      title={FINAL_STATUSES.includes(order.status) ? 'This order can no longer be changed' : undefined}
                      style={styles.statusSelect}
                    >
                      {allowedStatuses(order.status).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => printInvoice(order)} style={styles.printBtn} title="Print Invoice">🖨️</button>
                    <button
                      onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                      style={styles.expandBtn}
                    >
                      {isExpanded ? '▲' : '▼'}
                    </button>
                  </div>
                </div>

                {/* Expanded items */}
                {isExpanded && (
                  <div className="orderItems" style={styles.orderItems}>
                    {(order.orderItems || order.items || []).length === 0 ? (
                      <p style={{ color: '#94a3b8', fontSize: '13px' }}>No item details available.</p>
                    ) : (
                      <table style={styles.itemTable}>
                        <thead>
                          <tr>
                            {['Product', 'Qty', 'Unit Price', 'Subtotal'].map(h => (
                              <th key={h} style={styles.itemTh}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(order.orderItems || order.items || []).map((item, i) => (
                            <tr key={i}>
                              <td style={styles.itemTd}>{item.productName || item.product?.name || 'Product'}</td>
                              <td style={styles.itemTd}>{item.quantity || 1}</td>
                              <td style={styles.itemTd}>Rs. {(item.product?.price || item.price || 0).toLocaleString()}</td>
                              <td style={{ ...styles.itemTd, fontWeight: '700', color: '#7c3aed' }}>
                                Rs. {((item.product?.price || item.price || 0) * (item.quantity || 1)).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' },
  toast: {
    position: 'fixed', top: '24px', right: '28px', zIndex: 100,
    padding: '14px 20px', borderRadius: '14px', background: '#0f172a',
    color: 'white', fontWeight: '700', fontSize: '14px',
    boxShadow: '0 12px 40px rgba(15,23,42,0.3)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { margin: 0, fontSize: '22px', fontWeight: '800', color: '#0f172a' },
  sub: { margin: '4px 0 0', color: '#64748b', fontSize: '13px' },
  filtersRow: { display: 'flex', flexDirection: 'column', gap: '12px' },
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px', borderRadius: '16px',
    background: 'white', border: '1px solid rgba(148,163,184,0.24)',
  },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#334155', background: 'transparent' },
  statusTabs: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  statusTab: {
    padding: '8px 14px', borderRadius: '10px', cursor: 'pointer',
    fontSize: '12px', transition: 'all 0.15s ease',
  },
  loadingBox: { padding: '60px', textAlign: 'center', color: '#64748b', background: 'white', borderRadius: '20px' },
  emptyBox: { padding: '60px', textAlign: 'center', color: '#94a3b8', background: 'white', borderRadius: '20px', fontSize: '14px' },
  orderList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  orderCard: {
    background: 'white', borderRadius: '18px', overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  orderRow: {
    display: 'flex', alignItems: 'center', gap: '16px',
    padding: '16px 20px', flexWrap: 'wrap',
  },
  orderLeft: { display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '200px' },
  orderId: {
    width: '56px', height: '56px', borderRadius: '14px',
    background: '#eef2ff', color: '#4f46e5',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '800', fontSize: '13px', flexShrink: 0,
  },
  orderEmail: { fontWeight: '700', color: '#0f172a', fontSize: '14px' },
  orderDate: { color: '#94a3b8', fontSize: '12px', marginTop: '2px' },
  orderMid: { minWidth: '110px' },
  statusBadge: {
    display: 'inline-block', padding: '5px 12px', borderRadius: '999px',
    fontSize: '11px', fontWeight: '800',
  },
  orderAmount: { fontWeight: '800', color: '#7c3aed', fontSize: '16px', minWidth: '110px' },
  orderActions: { display: 'flex', gap: '8px', alignItems: 'center', marginLeft: 'auto' },
  statusSelect: {
    padding: '8px 12px', borderRadius: '10px', border: '1px solid #e2e8f0',
    fontSize: '13px', fontWeight: '700', color: '#334155', cursor: 'pointer',
    background: '#f8fafc', outline: 'none',
  },
  printBtn: {
    width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontSize: '16px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  expandBtn: {
    width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontSize: '13px', color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  orderItems: {
    padding: '0 20px 18px',
    borderTop: '1px solid #f1f5f9',
    paddingTop: '14px',
  },
  itemTable: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  itemTh: {
    textAlign: 'left', padding: '8px 12px', color: '#64748b',
    fontWeight: '700', fontSize: '11px', textTransform: 'uppercase',
    background: '#f8fafc', borderRadius: '6px',
  },
  itemTd: { padding: '10px 12px', color: '#334155', borderBottom: '1px solid #f1f5f9' },
};

export default AdminOrders;