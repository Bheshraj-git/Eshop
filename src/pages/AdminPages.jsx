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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [section]);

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
    return (
      <section className="section">
        <div className="container">
          <div className="spinner" role="status" aria-label="Checking permissions" />
        </div>
      </section>
    );
  }

  if (!auth.user || auth.user.role !== 'admin') {
    return (
      <section className="section">
        <div className="container">
          <div className="card" style={{ padding: '48px', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '12px' }}>Admin</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Administrator access is required to view this area.
            </p>
            <Link className="btn btn-primary" to="/">Back to Storefront</Link>
          </div>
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

  async function handleCreateCategory(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      id: String(values.get('id') || '').trim(),
      name: String(values.get('name') || '').trim(),
      description: String(values.get('description') || '').trim(),
      image: String(values.get('image') || '').trim(),
    };
    setFeedback('');
    const response = await fetch('/api/admin/categories', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setFeedback(data?.error?.message || 'Unable to create category.');
      return;
    }
    setFeedback(`Created category ${data.category.name}.`);
    form.reset();
    catalog.categories.retry();
  }

  async function handleDeleteCategory(categoryId, categoryName) {
    setFeedback('');
    const response = await fetch(`/api/admin/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setFeedback(`Deleted category ${categoryName}.`);
      catalog.categories.retry();
    } else {
      setFeedback(data?.error?.message || `Could not delete ${categoryName}.`);
    }
  }

  async function handleUserRole(userId, role) {
    setFeedback('');
    const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = await response.json();
    if (response.ok && data.user) {
      setUsers((current) => current.map((u) => (u.id === userId ? data.user : u)));
      setFeedback(`Updated ${data.user.email} role to ${role}.`);
    } else {
      setFeedback(data?.error?.message || 'Unable to update user role.');
    }
  }

  async function handleDeleteUser(userId, userEmail) {
    setFeedback('');
    const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setUsers((current) => current.filter((u) => u.id !== userId));
      setFeedback(`Deleted user ${userEmail}.`);
    } else {
      setFeedback(data?.error?.message || `Could not delete ${userEmail}.`);
    }
  }

  return (
    <div className="admin-layout">
      <aside className={sidebarOpen ? 'sidebar open' : 'sidebar'} aria-label="Admin navigation">
        <div className="sidebar-logo gradient-text">Admin Panel</div>
        <ul className="sidebar-nav">
          {adminSections.map(({ key, label, path }) => (
            <li key={key}>
              <NavLink to={path} end={key === 'overview'}>{label}</NavLink>
            </li>
          ))}
        </ul>
      </aside>

      <div className="admin-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1>Admin Dashboard</h1>
            <p>Storefront management for E-Shop.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm hamburger"
            onClick={() => setSidebarOpen((open) => !open)}
          >
            {sidebarOpen ? 'Close Menu' : 'Admin Menu'}
          </button>
        </div>

        {status === 'loading' && <div className="spinner" role="status" aria-label="Loading admin data" />}
        {feedback && (
          <div className="card" style={{ padding: '14px 20px', marginBottom: '20px', color: 'var(--primary-light)' }} role="status">
            {feedback}
          </div>
        )}

        {section === 'overview' && overview && (
          <div className="stack-lg fade-in">
            <div className="grid-4">
              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#6c63ff26', color: 'var(--primary-light)' }}>$</div>
                <div>
                  <div className="value">{formatPrice(overview.metrics.totalRevenue)}</div>
                  <div className="label">Total Revenue</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#43e97b26', color: 'var(--success)' }}>#</div>
                <div>
                  <div className="value">{overview.metrics.orderCount}</div>
                  <div className="label">Orders</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#f7971e26', color: 'var(--warning)' }}>◈</div>
                <div>
                  <div className="value">{overview.metrics.productCount}</div>
                  <div className="label">Products</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#38bdf826', color: 'var(--info)' }}>☺</div>
                <div>
                  <div className="value">{overview.metrics.userCount}</div>
                  <div className="label">Customers</div>
                </div>
              </div>
            </div>

            <div className="card table-wrap">
              <div style={{ padding: '20px 20px 8px' }}>
                <h2 style={{ fontSize: '1.15rem' }}>Recent Orders</h2>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td><span className="badge badge-primary">{order.status}</span></td>
                      <td style={{ fontWeight: 700 }}>{formatPrice(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'products' && (
          <div className="stack-lg fade-in">
            <form className="card stack-lg" style={{ padding: '28px' }} onSubmit={handleCreateProduct}>
              <h2 style={{ fontSize: '1.25rem' }}>Add Product</h2>
              <div className="two-col-inputs">
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-id">Product ID (slug)</label>
                  <input id="prod-id" className="input" name="id" type="text" placeholder="usb-c-hub" required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-name">Name</label>
                  <input id="prod-name" className="input" name="name" type="text" placeholder="USB-C Pro Hub" required />
                </div>
              </div>
              <div className="two-col-inputs">
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-cat">Category</label>
                  <select id="prod-cat" className="select" name="categoryId" required>
                    {catalog.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-img">Image URL or filename</label>
                  <input id="prod-img" className="input" name="image" type="text" defaultValue="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80" required />
                </div>
              </div>
              <div className="two-col-inputs">
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-price">Price ($)</label>
                  <input id="prod-price" className="input" name="price" type="number" step="0.01" min="0" required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-prev">Previous Price ($ optional)</label>
                  <input id="prod-prev" className="input" name="previousPrice" type="number" step="0.01" min="0" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prod-stock">Stock</label>
                <input id="prod-stock" className="input" name="stock" type="number" min="0" defaultValue="25" required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prod-desc">Description</label>
                <textarea id="prod-desc" className="textarea" name="description" rows="2" required />
              </div>
              <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} type="submit" disabled={creating}>
                {creating ? 'Adding...' : 'Add Product'}
              </button>
            </form>

            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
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
                          className="btn btn-danger btn-sm"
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
          </div>
        )}

        {section === 'categories' && (
          <div className="stack-lg fade-in">
            <form className="card stack-lg" style={{ padding: '28px' }} onSubmit={handleCreateCategory}>
              <h2 style={{ fontSize: '1.25rem' }}>Add Category</h2>
              <div className="two-col-inputs">
                <div className="form-group">
                  <label className="form-label" htmlFor="cat-id">Category ID (slug)</label>
                  <input id="cat-id" className="input" name="id" type="text" placeholder="c5" required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="cat-name">Name</label>
                  <input id="cat-name" className="input" name="name" type="text" placeholder="Accessories" required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="cat-desc">Description</label>
                <input id="cat-desc" className="input" name="description" type="text" placeholder="Cables, stands, and hubs" required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="cat-img">Image URL (optional)</label>
                <input id="cat-img" className="input" name="image" type="text" placeholder="https://images.unsplash.com/..." />
              </div>
              <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} type="submit">Add Category</button>
            </form>

            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.departments.map((c) => (
                    <tr key={c.id}>
                      <td><code>{c.id}</code></td>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{c.description}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteCategory(c.id, c.name)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {section === 'orders' && (
          <div className="card table-wrap fade-in">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.shipping.fullName}</td>
                    <td style={{ fontWeight: 700 }}>{formatPrice(order.total)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ padding: '6px 10px', width: 'auto' }}
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value)}
                      >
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
          <div className="card table-wrap fade-in">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === auth.user.id;
                  return (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <select
                          className="select"
                          style={{ padding: '6px 10px', width: 'auto' }}
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleUserRole(u.id, e.target.value)}
                        >
                          <option value="customer">customer</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={isSelf}
                          onClick={() => handleDeleteUser(u.id, u.email)}
                        >
                          {isSelf ? 'Current User' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {['brands', 'payments', 'reviews', 'coupons', 'settings'].includes(section) && (
          <div className="card fade-in" style={{ padding: '32px' }}>
            <h2 style={{ textTransform: 'capitalize', fontSize: '1.25rem', marginBottom: '8px' }}>{section}</h2>
            <p style={{ color: 'var(--text-muted)' }}>Store configuration and {section} management panel.</p>
          </div>
        )}
      </div>
    </div>
  );
}
