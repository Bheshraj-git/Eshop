import React from 'react';
import { Link } from 'react-router';
import { CatalogFeedback, CategoryGrid, ProductCard } from '../components/CatalogUI.jsx';

const heroImageUrl = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80';

const benefits = [
  {
    title: 'Fast & Free Delivery',
    copy: 'Free shipping on all orders over $100. Delivered in 48 hours or less.',
    bg: '#6c63ff26',
    color: 'var(--primary-light)',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Secure Payment',
    copy: 'Your transactions are 100% encrypted and safe with us.',
    bg: '#43e97b26',
    color: 'var(--success)',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Premium Quality',
    copy: 'We source only the best products from top global brands.',
    bg: '#f7971e26',
    color: 'var(--warning)',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </svg>
    ),
  },
  {
    title: '24/7 Support',
    copy: 'Our customer support team is available round the clock.',
    bg: '#38bdf826',
    color: 'var(--info)',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

const testimonials = [
  { id: 't1', initials: 'JD', name: 'John Doe', role: 'Verified Buyer', quote: 'Absolutely love this store! The quality of exactly what I purchased was beyond my expectations and the delivery was blazing fast.' },
  { id: 't2', initials: 'JD', name: 'John Doe', role: 'Verified Buyer', quote: 'Absolutely love this store! The quality of exactly what I purchased was beyond my expectations and the delivery was blazing fast.' },
  { id: 't3', initials: 'JD', name: 'John Doe', role: 'Verified Buyer', quote: 'Absolutely love this store! The quality of exactly what I purchased was beyond my expectations and the delivery was blazing fast.' },
];

export default function HomePage({ shop, catalog }) {
  const { categories, departments, productList, products } = catalog;
  const offers = products.filter((product) => product.previousPrice);

  return (
    <>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="container hero-inner">
          <div className="hero-text fade-up">
            <h1 id="hero-title">
              Discover Premium <span className="gradient-text">Tech &amp; Gear.</span>
            </h1>
            <p>
              Upgrade your lifestyle with our curated collection of top-tier electronics, wearables, and accessories. Fast shipping and guaranteed quality.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/products">Shop Now <span aria-hidden="true">→</span></Link>
              <Link className="btn btn-outline btn-lg" to="/categories">Explore Categories</Link>
            </div>
          </div>
          <div className="hero-image slide-left">
            <div className="hero-img-wrap">
              <img
                src={heroImageUrl}
                alt="Hero"
                width="340"
                height="340"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="categories" aria-labelledby="categories-title" tabIndex={-1}>
        <div className="container">
          <div className="section-head-row">
            <div>
              <h2 className="section-title" id="categories-title">Shop by Category</h2>
              <p className="section-sub">Find exactly what you need quickly.</p>
            </div>
            <Link className="text-link" to="/categories">All Categories <span aria-hidden="true">→</span></Link>
          </div>
          <CatalogFeedback request={categories} label="categories" empty={!departments.length && 'No categories yet.'} />
          {departments.length > 0 && <CategoryGrid departments={departments} />}
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg2)' }} id="featured" aria-labelledby="featured-title" tabIndex={-1}>
        <div className="container">
          <div className="section-head-row">
            <div>
              <h2 className="section-title" id="featured-title">Trending Products</h2>
              <p className="section-sub">Our most popular items this week.</p>
            </div>
            <Link className="text-link" to="/products">View All <span aria-hidden="true">→</span></Link>
          </div>
          <CatalogFeedback request={productList} label="trending products" empty={!products.length && 'No products yet.'} />
          {products.length > 0 && (
            <div className="grid-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} shop={shop} titleAs="h3" />
              ))}
            </div>
          )}
        </div>
      </section>

      {offers.length > 0 && (
        <section className="section" aria-labelledby="offers-title">
          <div className="container">
            <div className="section-head-row">
              <div>
                <h2 className="section-title" id="offers-title">
                  Special Offers &amp; Promotions <span style={{ color: 'var(--secondary)' }} aria-hidden="true">%</span>
                </h2>
                <p className="section-sub">Don&apos;t miss these limited-time deals.</p>
              </div>
            </div>
            <div className="grid-4">
              {offers.map((product) => (
                <ProductCard key={product.id} product={product} shop={shop} titleAs="h3" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ background: 'var(--bg2)' }} aria-labelledby="guide-title">
        <div className="container">
          <div className="section-head-center">
            <h2 className="section-title" id="guide-title">Why Choose E-Shop?</h2>
            <p className="section-sub">We deliver an unmatched premium shopping experience.</p>
          </div>
          <div className="grid-4">
            {benefits.map(({ title, copy, bg, color, icon }) => (
              <div key={title} className="card" style={{ padding: '28px' }}>
                <div className="stat-icon" style={{ background: bg, color, marginBottom: '18px' }}>
                  {icon}
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '.92rem' }}>{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="customer-title">
        <div className="container">
          <div className="section-head-center">
            <h2 className="section-title" id="customer-title">What Our Customers Say</h2>
            <p className="section-sub">Trusted by thousands of happy shoppers.</p>
          </div>
          <div className="grid-3">
            {testimonials.map(({ id, initials, name, role, quote }) => (
              <div key={id} className="card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
                <blockquote style={{ color: 'var(--text-muted)', fontSize: '.95rem', flex: 1 }}>
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                      color: '#fff',
                      fontWeight: 700,
                      fontSize: '.85rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {initials}
                  </span>
                  <div>
                    <strong style={{ display: 'block', fontSize: '.95rem' }}>{name}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '.82rem' }}>{role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
