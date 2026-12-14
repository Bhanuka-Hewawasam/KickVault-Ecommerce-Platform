import { useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const CATEGORIES = ['Men', 'Women', 'Kids', 'Sports', 'Casual'];
const BRANDS = ['Nike', 'Adidas', 'Puma', 'New Balance', 'Converse', 'Vans', 'Reebok', 'Skechers'];
const SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45];

const emptyForm = {
  name: '', brand: '', category: '', price: '', description: '',
  imageUrl: '', stock: '', sizes: [],
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showHidden, setShowHidden] = useState(false);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      // Admin list includes deleted (hidden) products so they can be restored.
      const res = await API.get('/admin/products');
      setProducts(res.data);
    } catch (err) {
      showToast(`❌ ${err.response?.data?.message || 'Could not load products'}`);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openAdd = () => {
    setEditProduct(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name || '',
      brand: p.brand || '',
      category: p.category || '',
      price: p.price || '',
      description: p.description || '',
      imageUrl: p.imageUrl || '',
      stock: p.stock ?? p.stockQuantity ?? '',
      sizes: p.availableSizes ? p.availableSizes.split(',') : (p.sizes || []),
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const toggleSize = (size) => {
    setForm(f => ({
      ...f,
      sizes: f.sizes.includes(size.toString()) || f.sizes.includes(size)
        ? f.sizes.filter(s => s.toString() !== size.toString())
        : [...f.sizes, size.toString()],
    }));
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price) {
      showToast('❌ Name and Price are required!');
      return;
    }
   const payload = {
  name: form.name,
  brand: form.brand,
  category: form.category,
  price: parseFloat(form.price),
  description: form.description,
  imageUrl: form.imageUrl,
  stockQuantity: parseInt(form.stock) || 0,   // ✅ fixed
  availableSizes: form.sizes.join(','),
};
    try {
      if (editProduct) {
        await API.put(`/products/${editProduct.id}`, payload);
        showToast('✅ Product updated!');
      } else {
        await API.post('/products', payload);
        showToast('✅ Product added!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      // Keep the form open so the admin can fix the problem.
      showToast(`❌ ${err.response?.data?.message || 'Could not save product'}`);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/products/${id}`);
      setProducts(prev => prev.map(p => (p.id === id ? { ...p, active: false } : p)));
      showToast('🗑️ Product hidden from the shop');
    } catch (err) {
      showToast(`❌ ${err.response?.data?.message || 'Could not delete product'}`);
    }
    setConfirmDelete(null);
  };

  const handleRestore = async (id) => {
    try {
      const res = await API.put(`/admin/products/${id}/restore`);
      setProducts(prev => prev.map(p => (p.id === id ? res.data : p)));
      showToast('✅ Product restored');
    } catch (err) {
      showToast(`❌ ${err.response?.data?.message || 'Could not restore product'}`);
    }
  };

  const isHidden = (p) => p.active === false;
  const activeCount = products.filter(p => !isHidden(p)).length;
  const hiddenCount = products.length - activeCount;

  const filtered = products.filter(p => showHidden || !isHidden(p)).filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="kv-admin-page kv-admin-products" style={styles.container}>
      {toast && <div className="toast" style={styles.toast}>{toast}</div>}

      {/* Header */}
      <div className="header" style={styles.header}>
        <div>
          <h2 style={styles.title}>Product Management</h2>
          <p style={styles.sub}>
            {activeCount} in shop{hiddenCount > 0 ? ` · ${hiddenCount} hidden` : ''}
          </p>
        </div>
        <button onClick={openAdd} style={styles.addBtn}>+ Add Product</button>
      </div>

      {/* Search */}
      <div className="searchWrap" style={styles.searchWrap}>
        <span>🔍</span>
        <input
          style={styles.searchInput}
          placeholder="Search by name, brand, category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <label style={styles.hiddenToggle}>
        <input type="checkbox" checked={showHidden} onChange={e => setShowHidden(e.target.checked)} />
        Show hidden products
      </label>

      {/* Table */}
      {loading ? (
        <div style={styles.loadingBox}>Loading products...</div>
      ) : (
        <div className="tableWrap" style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Image', 'Name', 'Brand', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.id} style={{ ...(i % 2 === 0 ? styles.trEven : styles.tr), ...(isHidden(p) ? { opacity: 0.6 } : {}) }}>
                  <td style={styles.td}>
                    {p.imageUrl
                      ? <img src={p.imageUrl} alt={p.name} style={styles.thumb} />
                      : <div className="thumbPlaceholder" style={styles.thumbPlaceholder}>👟</div>
                    }
                  </td>
                  <td style={{ ...styles.td, fontWeight: '700', color: '#0f172a' }}>
                    {p.name}
                    {isHidden(p) && <span style={styles.hiddenBadge}>Hidden</span>}
                  </td>
                  <td style={styles.td}>{p.brand || '—'}</td>
                  <td style={styles.td}>
                    <span style={styles.categoryBadge}>{p.category || '—'}</span>
                  </td>
                  <td style={{ ...styles.td, fontWeight: '700', color: '#7c3aed' }}>
                    Rs. {(p.price || 0).toLocaleString()}
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.stockBadge,
                      background: (p.stock ?? p.stockQuantity ?? 0) < 5 ? '#fee2e2' : '#d1fae5',
                      color: (p.stock ?? p.stockQuantity ?? 0) < 5 ? '#b91c1c' : '#047857',
                    }}>
                      {p.stock ?? p.stockQuantity ?? 0}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div className="actionBtns" style={styles.actionBtns}>
                      <button onClick={() => openEdit(p)} style={styles.editBtn}>✏️ Edit</button>
                      {isHidden(p)
                        ? <button onClick={() => handleRestore(p.id)} style={styles.editBtn}>↩ Restore</button>
                        : <button onClick={() => setConfirmDelete(p)} style={styles.deleteBtn}>🗑️</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p style={styles.empty}>No products found.</p>
          )}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div className="overlay" style={styles.overlay}>
          <div className="confirmBox" style={styles.confirmBox}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
            <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>Delete Product?</h3>
            <p style={{ color: '#64748b', margin: '0 0 24px' }}>
              "{confirmDelete.name}" will be hidden from the shop. You can restore it later.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => setConfirmDelete(null)} style={styles.cancelBtn}>Cancel</button>
              <button onClick={() => handleDelete(confirmDelete.id)} style={styles.confirmDeleteBtn}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="overlay" style={styles.overlay}>
          <div className="modal" style={styles.modal}>
            <div className="modalHeader" style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editProduct ? '✏️ Edit Product' : '➕ Add Product'}</h3>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}>✕</button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} style={styles.input} placeholder="e.g. Nike Air Max 270" />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Brand</label>
                  <select name="brand" value={form.brand} onChange={handleChange} style={styles.input}>
                    <option value="">Select brand</option>
                    {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Category</label>
                  <select name="category" value={form.category} onChange={handleChange} style={styles.input}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Price (Rs.) *</label>
                  <input name="price" type="number" value={form.price} onChange={handleChange} style={styles.input} placeholder="24990" />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Stock Quantity</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleChange} style={styles.input} placeholder="0" />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Image URL</label>
                  <input name="imageUrl" value={form.imageUrl} onChange={handleChange} style={styles.input} placeholder="https://..." />
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} style={{ ...styles.input, height: '80px', resize: 'vertical' }} placeholder="Product description..." />
              </div>

              {/* Size selector */}
              <div style={styles.field}>
                <label style={styles.label}>Available Sizes</label>
                <div style={styles.sizeGrid}>
                  {SIZES.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(s)}
                      style={{
                        ...styles.sizeBtn,
                        ...(form.sizes.includes(s.toString()) ? styles.sizeBtnActive : {}),
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="modalFooter" style={styles.modalFooter}>
              <button onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancel</button>
              <button onClick={handleSubmit} style={styles.submitBtn}>
                {editProduct ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  hiddenToggle: { display: 'inline-flex', alignItems: 'center', gap: '8px', margin: '0 0 16px', fontSize: '14px', color: '#475569', cursor: 'pointer' },
  hiddenBadge: { marginLeft: '8px', padding: '2px 8px', borderRadius: '999px', background: '#e2e8f0', color: '#475569', fontSize: '11px', fontWeight: '700' },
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
  addBtn: {
    padding: '12px 22px', borderRadius: '14px', border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color: 'white', fontWeight: '800', cursor: 'pointer', fontSize: '14px',
    boxShadow: '0 8px 24px rgba(124,58,237,0.28)',
  },
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px', borderRadius: '16px',
    background: 'white', border: '1px solid rgba(148,163,184,0.24)',
    boxShadow: '0 2px 10px rgba(15,23,42,0.05)',
  },
  searchInput: {
    flex: 1, border: 'none', outline: 'none',
    fontSize: '14px', color: '#334155', background: 'transparent',
  },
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
  tr: {},
  trEven: { background: '#fafbff' },
  td: { padding: '12px 16px', color: '#475569', verticalAlign: 'middle' },
  thumb: { width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover' },
  thumbPlaceholder: {
    width: '48px', height: '48px', borderRadius: '10px',
    background: '#eef2ff', display: 'flex', alignItems: 'center',
    justify: 'center', fontSize: '22px',
  },
  categoryBadge: {
    padding: '4px 10px', borderRadius: '999px', fontSize: '11px',
    fontWeight: '700', background: '#ede9fe', color: '#5b21b6',
  },
  stockBadge: {
    padding: '4px 12px', borderRadius: '999px',
    fontSize: '12px', fontWeight: '800',
  },
  actionBtns: { display: 'flex', gap: '8px' },
  editBtn: {
    padding: '6px 12px', borderRadius: '10px', border: '1px solid #dbeafe',
    background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer',
    fontSize: '12px', fontWeight: '700',
  },
  deleteBtn: {
    padding: '6px 10px', borderRadius: '10px', border: '1px solid #fee2e2',
    background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: '14px',
  },
  loadingBox: {
    padding: '60px', textAlign: 'center', color: '#64748b',
    background: 'white', borderRadius: '20px',
  },
  empty: { textAlign: 'center', color: '#94a3b8', padding: '40px', fontSize: '14px' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 50, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'white', borderRadius: '24px', width: 'min(680px, 95vw)',
    maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
    boxShadow: '0 30px 80px rgba(15,23,42,0.25)',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '20px 24px', borderBottom: '1px solid #f1f5f9',
  },
  modalTitle: { margin: 0, fontSize: '18px', fontWeight: '800', color: '#0f172a' },
  closeBtn: {
    width: '32px', height: '32px', borderRadius: '10px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontSize: '16px', color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  modalBody: { padding: '22px 24px', overflowY: 'auto', flex: 1 },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '4px' },
  label: { fontSize: '12px', fontWeight: '800', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.06em' },
  input: {
    padding: '11px 14px', borderRadius: '12px', border: '1px solid rgba(148,163,184,0.35)',
    fontSize: '14px', color: '#0f172a', outline: 'none', background: '#fafbff',
    fontFamily: 'inherit',
  },
  sizeGrid: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  sizeBtn: {
    width: '44px', height: '44px', borderRadius: '12px',
    border: '1.5px solid #e2e8f0', background: 'white',
    cursor: 'pointer', fontSize: '13px', fontWeight: '700', color: '#475569',
  },
  sizeBtnActive: {
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color: 'white', border: '1.5px solid #7c3aed',
  },
  modalFooter: {
    display: 'flex', justifyContent: 'flex-end', gap: '12px',
    padding: '18px 24px', borderTop: '1px solid #f1f5f9',
  },
  cancelBtn: {
    padding: '11px 20px', borderRadius: '12px', border: '1px solid #e2e8f0',
    background: 'white', cursor: 'pointer', fontWeight: '700', fontSize: '14px', color: '#64748b',
  },
  submitBtn: {
    padding: '11px 24px', borderRadius: '12px', border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color: 'white', cursor: 'pointer', fontWeight: '800', fontSize: '14px',
    boxShadow: '0 8px 22px rgba(124,58,237,0.28)',
  },
  confirmBox: {
    background: 'white', borderRadius: '20px', padding: '36px',
    textAlign: 'center', maxWidth: '360px', width: '90vw',
    boxShadow: '0 20px 60px rgba(15,23,42,0.22)',
  },
  confirmDeleteBtn: {
    padding: '11px 24px', borderRadius: '12px', border: 'none',
    background: '#dc2626', color: 'white', cursor: 'pointer',
    fontWeight: '800', fontSize: '14px',
  },
};

export default AdminProducts;