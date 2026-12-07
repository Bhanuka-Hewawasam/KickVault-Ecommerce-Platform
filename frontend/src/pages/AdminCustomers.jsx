import { useState, useEffect } from 'react';
import API from '../services/api';

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState('');

  const fetchCustomers = async () => {
    try {
      const res = await API.get('/users/all');
      const custs = res.data.filter(u => u.role === 'CUSTOMER');
      setCustomers(custs);
    } catch {
      setCustomers(mockCustomers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const viewHistory = async (customer) => {
    setSelected(customer);
    try {
      const res = await API.get(`/orders/user/${customer.id}`);
      setOrders(res.data);
    } catch {
      setOrders(mockOrders.filter((_, i) => i % 2 === (customer.id % 2)));
    }
  };

  const toggleBlock = async (customer) => {
    const action = customer.blocked ? 'unblocked' : 'blocked';
    try {
      const res = await API.put(`/users/${customer.id}/block`, { blocked: !customer.blocked });
      setCustomers(prev =>
        prev.map(c => c.id === customer.id ? { ...c, blocked: res.data.blocked } : c)
      );
      setToast(`✅ Customer ${action}!`);
    } catch (err) {
      setToast(`❌ ${err.response?.data?.message || 'Could not update customer'}`);
    }
    setTimeout(() => setToast(''), 3000);
  };

  const filtered = customers.filter(c =>
    (c.fullName || c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const statusStyle = (s) => {
    const map = {
      DELIVERED: { color: '#059669', bg: '#d1fae5' },
      PENDING: { color: '#d97706', bg: '#fef3c7' },
      PROCESSING: { color: '#2563eb', bg: '#dbeafe' },
      SHIPPED: { color: '#7c3aed', bg: '#ede9fe' },
      CANCELLED: { color: '#dc2626', bg: '#fee2e2' },
    };
    return map[s] || { color: '#64748b', bg: '#f1f5f9' };
  };

  return (
    <div style={styles.container}>
      {toast && <div style={styles.toast}>{toast}</div>}

      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Customer Management</h2>
          <p style={styles.sub}>{customers.length} registered customers</p>
        </div>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <span>🔍</span>
        <input
          style={styles.searchInput}
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={styles.loadingBox}>Loading customers...</div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Avatar', 'Name', 'Email', 'Phone', 'Joined', 'Status', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} style={i % 2 === 0 ? styles.trEven : {}}>
                  <td style={styles.td}>
                    <div style={{ ...styles.avatar, background: avatarColor(c.email) }}>
                      {(c.fullName || c.name || c.email || '?')[0].toUpperCase()}
                    </div>
                  </td>
                  <td style={{ ...styles.td, fontWeight: '700', color: '#0f172a' }}>
                    {c.fullName || c.name || '—'}
                  </td>
                  <td style={styles.td}>{c.email}</td>
                  <td style={styles.td}>{c.phone || '—'}</td>
                  <td style={styles.td}>
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      background: c.blocked ? '#fee2e2' : '#d1fae5',
                      color: c.blocked ? '#b91c1c' : '#047857',
                    }}>
                      {c.blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionBtns}>
                      <button onClick={() => viewHistory(c)} style={styles.viewBtn}>📋 History</button>
                      <button
                        onClick={() => toggleBlock(c)}
                        style={c.blocked ? styles.unblockBtn : styles.blockBtn}
                      >
                        {c.blocked ? '🔓' : '🚫'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p style={styles.empty}>No customers found.</p>
          )}
        </div>
      )}

      {/* Purchase History Modal */}
      {selected && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>📋 Purchase History</h3>
                <p style={styles.modalSub}>{selected.fullName || selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)} style={styles.closeBtn}>✕</button>
            </div>
            <div style={styles.modalBody}>
              {orders.length === 0 ? (
                <p style={styles.empty}>No orders found for this customer.</p>
              ) : (
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      {['Order ID', 'Date', 'Amount', 'Status'].map(h => (
                        <th key={h} style={styles.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => {
                      const sc = statusStyle(o.status);
                      return (
                        <tr key={o.id} style={i % 2 === 0 ? styles.trEven : {}}>
                          <td style={{ ...styles.td, fontWeight: '700' }}>#{o.id}</td>
                          <td style={styles.td}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td style={{ ...styles.td, fontWeight: '700', color: '#7c3aed' }}>Rs. {(o.totalAmount || 0).toLocaleString()}</td>
                          <td style={styles.td}>
                            <span style={{ ...styles.badge, color: sc.color, background: sc.bg }}>{o.status}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            <div style={styles.modalFooter}>
              <div style={styles.totalRow}>
                <span style={{ color: '#64748b', fontWeight: '600' }}>Total Spent:</span>
                <strong style={{ color: '#7c3aed', fontSize: '18px' }}>
                  Rs. {orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toLocaleString()}
                </strong>
              </div>
              <button onClick={() => setSelected(null)} style={styles.closeModalBtn}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const avatarColor = (email = '') => {
  const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  return colors[email.charCodeAt(0) % colors.length];
};

const mockCustomers = [
  { id: 1, fullName: 'John Silva', email: 'john@gmail.com', phone: '0771234567', role: 'CUSTOMER', blocked: false, createdAt: '2024-01-15' },
  { id: 2, fullName: 'Sara Fernando', email: 'sara@gmail.com', phone: '0712345678', role: 'CUSTOMER', blocked: false, createdAt: '2024-02-20' },
  { id: 3, fullName: 'Mike Perera', email: 'mike@gmail.com', phone: null, role: 'CUSTOMER', blocked: true, createdAt: '2024-03-10' },
  { id: 4, fullName: 'Amy Jayasinghe', email: 'amy@gmail.com', phone: '0761234567', role: 'CUSTOMER', blocked: false, createdAt: '2024-04-05' },
];
const mockOrders = [
  { id: 101, totalAmount: 24990, status: 'DELIVERED', createdAt: '2024-06-01' },
  { id: 103, totalAmount: 12990, status: 'PENDING', createdAt: '2024-06-08' },
];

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
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px', borderRadius: '16px',
    background: 'white', border: '1px solid rgba(148,163,184,0.24)',
  },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#334155', background: 'transparent' },
  tableWrap: {
    background: 'white', borderRadius: '20px', overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(15,23,42,0.07)',
    border: '1px solid rgba(148,163,184,0.16)',
  },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  thead: { background: '#f8fafc' },
  th: {
    textAlign: 'left', padding: '14px 16px', color: '#64748b',
    fontWeight: '700', fontSize: '11px', textTransform: 'uppercase',
    letterSpacing: '0.06em', borderBottom: '1px solid #f1f5f9',
  },
  trEven: { background: '#fafbff' },
  td: { padding: '12px 16px', color: '#475569', verticalAlign: 'middle' },
  avatar: {
    width: '36px', height: '36px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'white', fontWeight: '800', fontSize: '15px',
  },
  badge: {
    display: 'inline-block', padding: '4px 10px', borderRadius: '999px',
    fontSize: '11px', fontWeight: '800',
  },
  actionBtns: { display: 'flex', gap: '8px' },
  viewBtn: {
    padding: '6px 12px', borderRadius: '10px', border: '1px solid #dbeafe',
    background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer',
    fontSize: '12px', fontWeight: '700',
  },
  blockBtn: {
    width: '34px', height: '34px', borderRadius: '10px', border: '1px solid #fee2e2',
    background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: '15px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  unblockBtn: {
    width: '34px', height: '34px', borderRadius: '10px', border: '1px solid #d1fae5',
    background: '#f0fdf4', color: '#059669', cursor: 'pointer', fontSize: '15px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  loadingBox: { padding: '60px', textAlign: 'center', color: '#64748b', background: 'white', borderRadius: '20px' },
  empty: { textAlign: 'center', color: '#94a3b8', padding: '40px', fontSize: '14px' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 50, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'white', borderRadius: '24px', width: 'min(680px, 95vw)',
    maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
    boxShadow: '0 30px 80px rgba(15,23,42,0.25)',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '22px 24px', borderBottom: '1px solid #f1f5f9',
  },
  modalTitle: { margin: 0, fontSize: '18px', fontWeight: '800', color: '#0f172a' },
  modalSub: { margin: '4px 0 0', color: '#64748b', fontSize: '13px' },
  closeBtn: {
    width: '32px', height: '32px', borderRadius: '10px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontSize: '16px', color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  modalBody: { padding: '20px 24px', overflowY: 'auto', flex: 1 },
  modalFooter: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 24px', borderTop: '1px solid #f1f5f9',
  },
  totalRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  closeModalBtn: {
    padding: '10px 22px', borderRadius: '12px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontWeight: '700', color: '#64748b',
  },
};

export default AdminCustomers;