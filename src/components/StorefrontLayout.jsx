import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function MenuIcon({ open }) {
  return open ? (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ) : (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export default function StorefrontLayout({ children, shop, auth }) {
  const { pathname } = useLocation();
  const currentPath = useRef(pathname);
  const main = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    const title = main.current?.querySelector('h1, h2')?.textContent;
    document.title = pathname === '/' ? 'E-Shop | Home' : `${title || 'Storefront'} | E-Shop`;
    if (currentPath.current !== pathname) {
      currentPath.current = pathname;
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname]);

  async function handleSubscribe(event) {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    setSubscribing(true);
    setNewsletterStatus('');
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setNewsletterStatus(data?.error?.message || 'Unable to subscribe right now.');
      } else {
        setNewsletterStatus(data.message || 'Subscribed!');
        setNewsletterEmail('');
      }
    } catch {
      setNewsletterStatus('Unable to reach the newsletter service.');
    } finally {
      setSubscribing(false);
    }
  }

  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="site-layout">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="navbar" id="top" tabIndex={-1}>
        <Link className="navbar-brand gradient-text" to="/">E-Shop</Link>

        <ul className="nav-links" aria-label="Main navigation">
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/products">Products</NavLink></li>
          <li><NavLink to="/categories">Categories</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
        </ul>

        <div className="nav-icons">
          <NavLink className="nav-icon-btn" to="/wishlist" aria-label={`Wishlist (${shop.wishlist.length} items)`}>
            <HeartIcon />
            {shop.wishlist.length > 0 && <span className="nav-badge">{shop.wishlist.length}</span>}
          </NavLink>
          <NavLink className="nav-icon-btn" to="/cart" aria-label={`Cart (${shop.cartCount} items)`}>
            <CartIcon />
            {shop.cartCount > 0 && <span className="nav-badge">{shop.cartCount}</span>}
          </NavLink>
          {auth.user ? (
            <>
              <NavLink className="btn btn-secondary btn-sm" to="/profile">Profile</NavLink>
              {auth.user.role === 'admin' && (
                <NavLink className="btn btn-outline btn-sm" to="/admin">Admin</NavLink>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => { auth.signOut().catch(() => {}); }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink className="btn btn-outline btn-sm" to="/login">Login</NavLink>
              <NavLink className="btn btn-primary btn-sm" to="/register">Register</NavLink>
            </>
          )}
          <button
            type="button"
            className="hamburger"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </header>

      <nav className={mobileOpen ? 'mobile-nav open' : 'mobile-nav'} aria-label="Mobile navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>

      <main ref={main} className="site-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <p className="visually-hidden" role="status">{auth.notice || shop.notice}</p>

      {!isAdminRoute && (
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-col">
                <Link className="navbar-brand gradient-text" to="/">E-Shop</Link>
                <p style={{ color: 'var(--text-muted)', marginTop: '12px', fontSize: '.92rem' }}>
                  The best place to buy premium products with fast delivery.
                </p>
              </div>
              <div className="footer-col">
                <h4>Quick Links</h4>
                <ul>
                  <li><Link to="/">Home</Link></li>
                  <li><Link to="/products">Products</Link></li>
                  <li><Link to="/categories">Categories</Link></li>
                  <li><Link to="/contact">Contact</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Support</h4>
                <ul>
                  <li><Link to="/contact">FAQ</Link></li>
                  <li><Link to="/contact">Shipping Info</Link></li>
                  <li><Link to="/contact">Returns</Link></li>
                  <li><Link to="/contact">Store Policy</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Newsletter</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem' }}>
                  Subscribe for future updates &amp; discounts.
                </p>
                <form className="newsletter-row" onSubmit={handleSubscribe}>
                  <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
                  <input
                    id="newsletter-email"
                    className="input"
                    type="email"
                    placeholder="Email address"
                    value={newsletterEmail}
                    onChange={(event) => setNewsletterEmail(event.target.value)}
                    required
                  />
                  <button className="btn btn-primary" type="submit" disabled={subscribing}>
                    {subscribing ? 'Sending...' : 'Subscribe'}
                  </button>
                </form>
                {newsletterStatus && (
                  <p style={{ color: 'var(--primary-light)', marginTop: '8px', fontSize: '.85rem' }} role="status">
                    {newsletterStatus}
                  </p>
                )}
              </div>
            </div>
            <div className="footer-bottom">
              <span>© 2026 E-Shop Platform. All rights reserved.</span>
              <a className="text-link" href="#top">Back to top <span aria-hidden="true">↑</span></a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
