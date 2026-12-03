import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router';

export default function StorefrontLayout({ children, shop }) {
  const { pathname } = useLocation();
  const currentPath = useRef(pathname);
  const main = useRef(null);

  useEffect(() => {
    const title = main.current.querySelector('h1')?.textContent;
    document.title = pathname === '/' ? 'Eshop | Tech and gear' : `${title || 'Storefront'} | Eshop`;
    if (currentPath.current !== pathname) {
      currentPath.current = pathname;
      window.scrollTo(0, 0);
      main.current.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <div className="site-layout">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header" id="top" tabIndex={-1}>
        <div className="container header-inner">
          <Link className="wordmark" to="/">Eshop<span aria-hidden="true">.</span></Link>
          <nav className="site-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/products">Products</NavLink>
            <NavLink to="/categories">Categories</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/wishlist">Wishlist{shop.wishlist.length > 0 && ` (${shop.wishlist.length})`}</NavLink>
            <NavLink to="/cart">Cart{shop.cartCount > 0 && ` (${shop.cartCount})`}</NavLink>
            <NavLink to="/login">Sign in</NavLink>
          </nav>
        </div>
      </header>

      <main ref={main} className="container site-main" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <p className="visually-hidden" role="status">{shop.notice}</p>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Eshop</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
