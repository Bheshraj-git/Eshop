import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { formatPrice } from '../data/formatPrice.js';

export function ProfilePage({ auth }) {
  const [orders, setOrders] = useState([]);
  const [ordersStatus, setOrdersStatus] = useState('idle');
  const [name, setName] = useState(auth.user?.name || '');
  const [profileMessage, setProfileMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (auth.user?.name) setName(auth.user.name);
  }, [auth.user?.name]);

  useEffect(() => {
    if (!auth.user) return undefined;
    const controller = new AbortController();
    setOrdersStatus('loading');
    fetch('/api/orders', { signal: controller.signal, credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data) => {
        if (controller.signal.aborted) return;
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setOrdersStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setOrdersStatus('error');
      });
    return () => controller.abort();
  }, [auth.user]);

  if (auth.status === 'loading') {
    return <section className="route-page"><h1>My Profile</h1><p role="status">Loading account...</p></section>;
  }

  if (!auth.user) {
    return (
      <section className="route-page">
        <h1>My Profile</h1>
        <div className="route-panel empty-state">
          <p>Sign in to view your profile and order history.</p>
          <Link className="button button-gradient" to="/login">Sign in</Link>
        </div>
      </section>
    );
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    setSaving(true);
    setProfileMessage('');
    try {
      const response = await fetch('/api/me', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setProfileMessage(data?.error?.message || 'Unable to update profile.');
      } else {
        if (data?.user) auth.updateUser(data.user);
        setProfileMessage('Profile updated.');
      }
    } catch {
      setProfileMessage('Unable to reach the account service.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="route-page">
      <h1>My Profile</h1>
      <p className="page-description">Manage your account settings and review your orders.</p>
      <div className="profile-layout">
        <form className="route-panel preview-form" onSubmit={handleProfileSave}>
          <h2>Account Settings</h2>
          <label>
            Full Name
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
          </label>
          <label>
            Email Address
            <input type="email" value={auth.user.email} disabled />
          </label>
          <div className="card-actions">
            <button className="button button-gradient" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button className="button button-secondary" type="button" onClick={() => auth.signOut().catch(() => {})}>
              Sign out
            </button>
          </div>
          {profileMessage && <p className="form-status" role="status">{profileMessage}</p>}
        </form>

        <div className="route-panel">
          <h2>Order History</h2>
          {ordersStatus === 'loading' && <p role="status">Loading orders...</p>}
          {ordersStatus === 'error' && <p role="alert">Could not load your orders.</p>}
          {ordersStatus === 'ready' && orders.length === 0 && (
            <p className="page-description">You have not placed any orders yet.</p>
          )}
          {orders.length > 0 && (
            <ul className="order-history-list">
              {orders.map((order) => (
                <li key={order.id} className="order-history-item">
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <p className="page-description">
                      {new Date(order.createdAt).toLocaleDateString()} · {order.status} · {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="card-actions">
                    <strong>{formatPrice(order.total)}</strong>
                    <Link className="button button-secondary" to={`/invoice/${order.id}`}>Invoice</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export function InvoicePage({ auth }) {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!auth.user) return undefined;
    const controller = new AbortController();
    setStatus('loading');
    fetch(`/api/orders/${encodeURIComponent(id)}`, {
      signal: controller.signal,
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data) => {
        if (controller.signal.aborted) return;
        setOrder(data.order);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [id, auth.user]);

  if (!auth.user) {
    return (
      <section className="route-page">
        <h1>Invoice</h1>
        <div className="route-panel empty-state">
          <p>Sign in to view your invoice.</p>
          <Link className="button button-gradient" to="/login">Sign in</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="route-page">
      <div className="section-header">
        <div>
          <h1>Invoice</h1>
          {order && <p className="page-description">{order.orderNumber} · {new Date(order.createdAt).toLocaleDateString()}</p>}
        </div>
        {order && (
          <button className="button button-gradient no-print" type="button" onClick={() => window.print()}>
            Print Invoice
          </button>
        )}
      </div>

      {status === 'loading' && <p role="status">Loading invoice...</p>}
      {status === 'error' && <p role="alert">Could not load this invoice.</p>}
      {order && (
        <div className="route-panel invoice-panel">
          <div className="invoice-meta">
            <div>
              <h2>Billed To</h2>
              <p>{order.shipping.fullName}</p>
              <p>{order.shipping.address}</p>
              <p>{order.shipping.city}, {order.shipping.postalCode}</p>
              <p>{order.shipping.phone}</p>
            </div>
            <div>
              <h2>Order Status</h2>
              <p>{order.status}</p>
              <p>Payment: {order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
            </div>
          </div>

          <table className="store-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.name}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="summary-list invoice-totals">
            <div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div><dt>TVA (20%)</dt><dd>{formatPrice(order.tax)}</dd></div>
            <div><dt>Shipping</dt><dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd></div>
            <div className="summary-total"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
          <Link className="text-link no-print" to="/profile">Back to Profile</Link>
        </div>
      )}
    </section>
  );
}
