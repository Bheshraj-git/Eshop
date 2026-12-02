import React from 'react';

export default function StorefrontLayout({ children }) {
  return (
    <div className="site-layout">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header" id="top">
        <div className="container header-inner">
          <a className="wordmark" href="#top">Eshop<span aria-hidden="true">.</span></a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#top" aria-current="page">Home</a>
            <a href="#categories">Categories</a>
            <a href="#featured">Featured</a>
          </nav>
        </div>
      </header>

      <main className="container site-main" id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Eshop</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
