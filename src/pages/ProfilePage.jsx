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
    return (
      <section className="section">
        <div className="container">
          <div className="spinner" role="status" aria-label="Loading account" />
        </div>
      </section>
    );
  }

  if (!auth.user) {
    return (
      <section className="section">
        <div className="container">
          <div className="page-header">
            <h1>My Profile</h1>
          </div>
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
              Sign in to view your profile and order history.
            </p>
            <Link className="btn btn-primary" to="/login">Sign in</Link>
          </div>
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
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Manage your account settings and review your orders.</p>
        </div>

        <div className="grid-2 fade-in">
          <form className="card stack-lg" style={{ padding: '32px' }} onSubmit={handleProfileSave}>
            <h2 style={{ fontSize: '1.25rem' }}>Account Settings</h2>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                className="input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">Email Address</label>
              <input id="prof-email" className="input" type="email" value={auth.user.email} disabled />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => auth.signOut().catch(() => {})}>
                Sign out
              </button>
            </div>
            {profileMessage && (
              <p style={{ color: 'var(--primary-light)', fontSize: '.9rem' }} role="status">{profileMessage}</p>
            )}
          </form>

          <div className="card" style={{ padding: '32px' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Order History</h2>
            {ordersStatus === 'loading' && <div className="spinner" role="status" aria-label="Loading orders" />}
            {ordersStatus === 'error' && <p style={{ color: 'var(--error)' }} role="alert">Could not load your orders.</p>}
            {ordersStatus === 'ready' && orders.length === 0 && (
              <p style={{ color: 'var(--text-muted)' }}>You have not placed any orders yet.</p>
            )}
            {orders.length > 0 && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Status</th>
                      <th>Total</th>
                      <th>Invoice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.orderNumber}</strong>
                          <div style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td><span className="badge badge-primary">{order.status}</span></td>
                        <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{formatPrice(order.total)}</td>
                        <td>
                          <Link className="btn btn-outline btn-sm" to={`/invoice/${order.id}`}>Invoice</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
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
      <section className="section">
        <div className="container">
          <div className="card" style={{ padding: '40px', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Invoice</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Sign in to view your invoice.</p>
            <Link className="btn btn-primary" to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        {status === 'loading' && <div className="spinner" role="status" aria-label="Loading invoice" />}
        {status === 'error' && (
          <div className="card" style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
            <p style={{ color: 'var(--error)' }} role="alert">Could not load this invoice.</p>
          </div>
        )}
        {order && (
          <div className="invoice-page card fade-in">
            <div className="invoice-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <span className="navbar-brand gradient-text">E-Shop</span>
                <h1 style={{ fontSize: '1.6rem', marginTop: '8px' }}>Invoice #{order.orderNumber}</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '.9rem' }}>
                  Issued {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button className="btn btn-primary no-print" type="button" onClick={() => window.print()}>
                Print Invoice
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '24px', marginBottom: '32px' }}>
              <div>
                <h2 style={{ fontSize: '.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Billed To
                </h2>
                <p style={{ fontWeight: 600 }}>{order.shipping.fullName}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem' }}>{order.shipping.address}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem' }}>
                  {order.shipping.city}, {order.shipping.postalCode}
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem' }}>{order.shipping.phone}</p>
              </div>
              <div>
                <h2 style={{ fontSize: '.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Order Details
                </h2>
                <p><span className="badge badge-success">{order.status}</span></p>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem', marginTop: '8px' }}>
                  Payment: {order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}
                </p>
              </div>
            </div>

            <div className="table-wrap" style={{ marginBottom: '28px' }}>
              <table>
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
                      <td style={{ fontWeight: 700 }}>{formatPrice(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ maxWidth: '300px', marginLeft: 'auto' }}>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>TVA (20%)</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</span>
              </div>
              <div className="divider" />
              <div className="summary-total">
                <span>Total</span>
                <span style={{ color: 'var(--primary-light)' }}>{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="no-print" style={{ marginTop: '28px' }}>
              <Link className="text-link" to="/profile">← Back to Profile</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
