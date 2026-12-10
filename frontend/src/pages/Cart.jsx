import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { formatCardNumber, formatExpiry, validateCard } from '../utils/card';

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderMsg, setOrderMsg] = useState('');
  const [orderError, setOrderError] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [cardError, setCardError] = useState('');
  const navigate = useNavigate();

  const userId = localStorage.getItem('userId');

  const [form, setForm] = useState({
    address: '',
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const fetchCart = useCallback(async () => {
    try {
      const res = await API.get(`/cart/${userId}`);
      setCartItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const removeItem = async (cartItemId) => {
    try {
      await API.delete(`/cart/remove/${cartItemId}`);
      fetchCart();
    } catch (err) { console.error(err); }
  };

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const res = await API.put(`/cart/update/${item.id}`, { quantity: newQuantity });
      setCartItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: res.data.quantity } : i));
    } catch (err) {
      setOrderError(true);
      setOrderMsg(`${err.response?.data?.message || 'Could not update quantity'} ❌`);
      setTimeout(() => setOrderMsg(''), 3000);
    }
  };

  const getTotal = () => {
    return cartItems.reduce((sum, item) =>
      sum + (item.product.price * item.quantity), 0
    ).toFixed(2);
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;
    if (name === 'cardNumber') value = formatCardNumber(value);
    if (name === 'expiry') value = formatExpiry(value);
    if (name === 'cvv') value = value.replace(/\D/g, '').slice(0, 3);
    setCardError('');
    setForm({ ...form, [name]: value });
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    const problem = validateCard(form);
    if (problem) {
      setCardError(problem);
      return;
    }
    setPlacing(true);
    try {
      await API.post('/orders/place', {
        userId: userId,
        shippingAddress: form.address,
      });
      setOrderError(false);
      setOrderMsg('Order placed successfully! 🎉');
      setCartItems([]);
      setShowCheckout(false);
      setTimeout(() => {
        setOrderMsg('');
        navigate('/shop');
      }, 3000);
    } catch (err) {
      setOrderError(true);
      setOrderMsg(`${err.response?.data?.message || 'Failed to place order'} ❌`);
      setTimeout(() => setOrderMsg(''), 4000);
      // Stock may have changed, so reload the cart to show the latest state.
      fetchCart();
    } finally {
      setPlacing(false);
    }
  };

  return (
    <main className="kv-page shop-page cart-page">
      <nav className="top-nav">
        <div className="nav-brand">
          <div className="brand-icon">🛒</div>
          <div>
            <h1>Your Cart</h1>
            <span>Review order items</span>
          </div>
        </div>
        <button onClick={() => navigate('/shop')} className="nav-btn outline-btn">← Back to Shop</button>
      </nav>

      <section className="cart-hero reveal-up">
        <div>
          <span className="eyebrow dark">Checkout</span>
          <h2>Almost there. Confirm your items and place the order.</h2>
        </div>
        <div className="hero-card small-card">
          <span>Cart Items</span>
          <strong>{cartItems.length}</strong>
        </div>
      </section>

      {orderMsg && (
        <div className={`alert ${orderError ? 'alert-error' : 'alert-success'} floating-alert`}>{orderMsg}</div>
      )}

      {loading ? (
        <div className="state-card pulse-state">Loading cart...</div>
      ) : cartItems.length === 0 ? (
        <section className="empty-panel glass-card reveal-up">
          <div className="empty-icon">🛍️</div>
          <h2>Your cart is empty</h2>
          <p>Add some products from the shop before placing an order.</p>
          <button onClick={() => navigate('/shop')} className="primary-btn">Continue Shopping</button>
        </section>
      ) : (
        <section className="cart-layout reveal-up">
          <div className="cart-items-list">
            {cartItems.map(item => (
              <article key={item.id} className="cart-item-card">
                <div className="cart-img-box">
                  {item.product.imageUrl
                    ? <img src={item.product.imageUrl} alt={item.product.name} />
                    : <div className="cart-placeholder">📦</div>
                  }
                </div>
                <div className="cart-info">
                  <span>{item.product.category}</span>
                  <h3>{item.product.name}</h3>
                  <p>Rs. {item.product.price}</p>
                  <div className="cart-row">
                    <div className="qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >−</button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >+</button>
                      {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                    </div>
                    <strong>Rs. {(item.product.price * item.quantity).toFixed(2)}</strong>
                  </div>
                </div>
                <button onClick={() => removeItem(item.id)} className="remove-btn" aria-label="Remove item">🗑️</button>
              </article>
            ))}
          </div>

          <aside className="summary-card glass-card">
            <h3>Order Summary</h3>
            <div className="summary-line"><span>Items ({cartItems.length})</span><strong>Rs. {getTotal()}</strong></div>
            <div className="summary-line"><span>Delivery</span><strong className="green-text">Free</strong></div>
            <div className="summary-divider" />
            <div className="summary-total"><span>Total</span><strong>Rs. {getTotal()}</strong></div>
            <button onClick={() => setShowCheckout(true)} className="primary-btn shine-btn full-btn">Place Order 🎉</button>
          </aside>
        </section>
      )}

      {showCheckout && (
        <div className="modal-overlay" onClick={() => setShowCheckout(false)}>
          <div className="modal-card glass-card" onClick={(e) => e.stopPropagation()}>
            <h3>Checkout</h3>
            <form onSubmit={handleConfirmOrder} className="form-stack">
              {cardError && <div className="alert alert-error">{cardError}</div>}
              <label className="field">
                <span>Shipping Address</span>
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your delivery address"
                  required
                />
              </label>

              <label className="field">
                <span>Name on Card</span>
                <input
                  type="text"
                  name="cardName"
                  value={form.cardName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                />
              </label>

              <label className="field">
                <span>Card Number</span>
                <input
                  type="text"
                  name="cardNumber"
                  value={form.cardNumber}
                  onChange={handleChange}
                  placeholder="1234 5678 9012 3456"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={19}
                  required
                />
              </label>

              <div style={{ display: 'flex', gap: '12px' }}>
                <label className="field" style={{ flex: 1 }}>
                  <span>Expiry</span>
                  <input
                    type="text"
                    name="expiry"
                    value={form.expiry}
                    onChange={handleChange}
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                  />
                </label>
                <label className="field" style={{ flex: 1 }}>
                  <span>CVV</span>
                  <input
                    type="text"
                    name="cvv"
                    value={form.cvv}
                    onChange={handleChange}
                    placeholder="123"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={3}
                    required
                  />
                </label>
              </div>

              <div className="summary-total" style={{ margin: '8px 0' }}>
                <span>Total</span><strong>Rs. {getTotal()}</strong>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowCheckout(false)} className="nav-btn outline-btn" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn shine-btn" style={{ flex: 1 }} disabled={placing}>
                  {placing ? 'Placing...' : 'Confirm Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Cart;