import React, { useEffect, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router';
import { formatPrice } from '../data/formatPrice.js';

const adminSections = [
  { key: 'overview', label: 'Dashboard', path: '/admin' },
  { key: 'products', label: 'Products', path: '/admin/products' },
  { key: 'categories', label: 'Categories', path: '/admin/categories' },
  { key: 'brands', label: 'Brands', path: '/admin/brands' },
  { key: 'orders', label: 'Orders', path: '/admin/orders' },
  { key: 'users', label: 'Users', path: '/admin/users' },
  { key: 'payments', label: 'Payments', path: '/admin/payments' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews' },
  { key: 'coupons', label: 'Coupons', path: '/admin/coupons' },
  { key: 'settings', label: 'Settings', path: '/admin/settings' },
];

export default function AdminPage({ auth, catalog }) {
  const { section = 'overview' } = useParams();
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (auth.user?.role !== 'admin') return undefined;
    const controller = new AbortController();
    setStatus('loading');
    Promise.all([
      fetch('/api/admin/overview', { signal: controller.signal, credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/orders', { signal: controller.signal, credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/users', { signal: controller.signal, credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([ov, ord, usr]) => {
        if (controller.signal.aborted) return;
        if (ov) setOverview(ov);
        if (ord?.orders) setOrders(ord.orders);
        if (usr?.users) setUsers(usr.users);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [auth.user?.role]);

  if (auth.status === 'loading') {
    return <section className="route-page"><h1>Admin</h1><p role="status">Checking permissions...</p></section>;
  }

  if (!auth.user || auth.user.role !== 'admin') {
    return (
      <section className="route-page">
        <h1>Admin</h1>
        <div className="route-panel empty-state">
          <p>Administrator access is required to view this area.</p>
          <Link className="button button-gradient" to="/">Back to Storefront</Link>
        </div>
      </section>
    );
  }

  async function handleOrderStatus(orderId, nextStatus) {
    setFeedback('');
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (response.ok) {
      const data = await response.json();
      setOrders((current) => current.map((o) => (o.id === orderId ? data.order : o)));
      setFeedback(`Updated order ${data.order.orderNumber} to ${nextStatus}.`);
    }
  }

  async function handleCreateProduct(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const priceDollars = Number(values.get('price'));
    const previousDollars = String(values.get('previousPrice') || '').trim();
    const payload = {
      id: String(values.get('id') || '').trim(),
      name: String(values.get('name') || '').trim(),
      categoryId: String(values.get('categoryId') || '').trim(),
      price: Number.isFinite(priceDollars) ? Math.round(priceDollars * 100) : -1,
      previousPrice: previousDollars ? Math.round(Number(previousDollars) * 100) : null,
      stock: Number(values.get('stock') || 25),
      image: String(values.get('image') || 'studio-headphones.jpg').trim(),
      description: String(values.get('description') || '').trim(),
    };

    setFeedback('');
    setCreating(true);
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setFeedback(data?.error?.message || 'Unable to create product.');
        return;
      }
      setFeedback(`Created product ${data.product.name}.`);
      form.reset();
      catalog.productList.retry();
    } catch {
      setFeedback('Unable to reach the admin service.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteProduct(productId, productName) {
    setFeedback('');
    const response = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    if (response.ok) {
      setFeedback(`Deleted product ${productName}.`);
      catalog.productList.retry();
    } else {
      setFeedback(`Could not delete ${productName}.`);
    }
  }

  return (
    <section className="route-page">
      <h1>Admin Dashboard</h1>
      <p className="page-description">Storefront management for E-Shop.</p>
      <div className="admin-layout">
        <nav className="route-panel admin-sidebar" aria-label="Admin navigation">
          {adminSections.map(({ key, label, path }) => (
            <NavLink key={key} to={path} end={key === 'overview'}>{label}</NavLink>
          ))}
        </nav>

        <div className="admin-content">
          {status === 'loading' && <p role="status">Loading admin data...</p>}
          {feedback && <p className="form-status" role="status">{feedback}</p>}

          {section === 'overview' && overview && (
            <>
              <div className="admin-kpis">
                <div className="route-panel"><span>Total Revenue</span><strong>{formatPrice(overview.metrics.totalRevenue)}</strong></div>
                <div className="route-panel"><span>Orders</span><strong>{overview.metrics.orderCount}</strong></div>
                <div className="route-panel"><span>Products</span><strong>{overview.metrics.productCount}</strong></div>
                <div className="route-panel"><span>Customers</span><strong>{overview.metrics.userCount}</strong></div>
              </div>
              <div className="route-panel">
                <h2>Recent Orders</h2>
                <ul className="order-history-list">
                  {overview.recentOrders.map((order) => (
                    <li key={order.id} className="order-history-item">
                      <span>{order.orderNumber} · {order.status}</span>
                      <strong>{formatPrice(order.total)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {section === 'products' && (
            <>
              <form className="route-panel preview-form" onSubmit={handleCreateProduct}>
                <h2>Add Product</h2>
                <div className="two-col-fields">
                  <label>Product ID (slug)<input name="id" type="text" placeholder="usb-c-hub" required /></label>
                  <label>Name<input name="name" type="text" placeholder="USB-C Pro Hub" required /></label>
                </div>
                <div className="two-col-fields">
                  <label>
                    Category
                    <select name="categoryId" required>
                      {catalog.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </label>
                  <label>Image filename<input name="image" type="text" defaultValue="studio-headphones.jpg" required /></label>
                </div>
                <div className="two-col-fields">
                  <label>Price ($)<input name="price" type="number" step="0.01" min="0" required /></label>
                  <label>Previous Price ($ optional)<input name="previousPrice" type="number" step="0.01" min="0" /></label>
                </div>
                <label>Stock<input name="stock" type="number" min="0" defaultValue="25" required /></label>
                <label>Description<textarea name="description" rows="2" required /></label>
                <button className="button button-gradient" type="submit" disabled={creating}>
                  {creating ? 'Adding...' : 'Add Product'}
                </button>
              </form>
              <div className="route-panel table-wrap">
                <h2>Products ({catalog.products.length})</h2>
                <table className="store-table">
                  <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Action</th></tr></thead>
                  <tbody>
                    {catalog.products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{formatPrice(p.price)}</td>
                        <td>{p.stock}</td>
                        <td>
                          <button
                            type="button"
                            className="button button-secondary"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {section === 'categories' && (
            <div className="route-panel">
              <h2>Categories ({catalog.departments.length})</h2>
              <ul className="order-history-list">
                {catalog.departments.map((c) => (
                  <li key={c.id} className="order-history-item">
                    <strong>{c.name}</strong>
                    <span>{c.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {section === 'orders' && (
            <div className="route-panel">
              <h2>Orders ({orders.length})</h2>
              <table className="store-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.shipping.fullName}</td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        <select value={order.status} onChange={(e) => handleOrderStatus(order.id, e.target.value)}>
                          {['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section === 'users' && (
            <div className="route-panel">
              <h2>Users ({users.length})</h2>
              <table className="store-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {['brands', 'payments', 'reviews', 'coupons', 'settings'].includes(section) && (
            <div className="route-panel">
              <h2 style={{ textTransform: 'capitalize' }}>{section}</h2>
              <p className="page-description">Store configuration and {section} management panel.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
