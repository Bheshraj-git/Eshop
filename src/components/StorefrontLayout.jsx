import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

export default function StorefrontLayout({ children, shop, auth }) {
  const { pathname } = useLocation();
  const currentPath = useRef(pathname);
  const main = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const title = main.current.querySelector('h1')?.textContent;
    document.title = pathname === '/' ? 'E-Shop | Home' : `${title || 'Storefront'} | E-Shop`;
    if (currentPath.current !== pathname) {
      currentPath.current = pathname;
      window.scrollTo(0, 0);
      main.current.focus({ preventScroll: true });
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

  return (
    <div className="site-layout">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header" id="top" tabIndex={-1}>
        <div className="container header-inner">
          <Link className="wordmark" to="/">E-Shop</Link>
          <nav className="site-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/products">Products</NavLink>
            <NavLink to="/categories">Categories</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <div className="header-actions">
            <NavLink className="icon-button" to="/wishlist" aria-label={`Wishlist (${shop.wishlist.length} items)`}>
              <HeartIcon />
              {shop.wishlist.length > 0 && <span className="icon-badge">{shop.wishlist.length}</span>}
            </NavLink>
            <NavLink className="icon-button" to="/cart" aria-label={`Cart (${shop.cartCount} items)`}>
              <CartIcon />
              {shop.cartCount > 0 && <span className="icon-badge">{shop.cartCount}</span>}
            </NavLink>
            {auth.user ? (
              <>
                <NavLink className="button button-secondary nav-cta" to="/profile">Profile</NavLink>
                {auth.user.role === 'admin' && (
                  <NavLink className="button button-secondary nav-cta" to="/admin">Admin</NavLink>
                )}
                <button
                  type="button"
                  className="button button-gradient nav-cta"
                  onClick={() => { auth.signOut().catch(() => {}); }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink className="button button-secondary nav-cta" to="/login">Login</NavLink>
                <NavLink className="button button-gradient nav-cta" to="/register">Register</NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main ref={main} className="container site-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <p className="visually-hidden" role="status">{auth.notice || shop.notice}</p>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-col">
            <Link className="wordmark" to="/">E-Shop</Link>
            <p className="footer-copy">The best place to buy premium products with fast delivery.</p>
          </div>
          <div className="footer-col">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Support</h3>
            <ul>
              <li><Link to="/contact">FAQ</Link></li>
              <li><Link to="/contact">Shipping Info</Link></li>
              <li><Link to="/contact">Returns</Link></li>
              <li><Link to="/contact">Store Policy</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Newsletter</h3>
            <p className="footer-copy">Subscribe for future updates &amp; discounts.</p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Email address"
                value={newsletterEmail}
                onChange={(event) => setNewsletterEmail(event.target.value)}
                required
              />
              <button className="button button-gradient" type="submit" disabled={subscribing}>
                {subscribing ? 'Sending...' : 'Subscribe'}
              </button>
            </form>
            {newsletterStatus && <p className="newsletter-status" role="status">{newsletterStatus}</p>}
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 E-Shop Platform. All rights reserved.</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
