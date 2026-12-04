import React from 'react';
import { Link } from 'react-router';
import { CatalogFeedback, CategoryGrid, ProductCard } from '../components/CatalogUI.jsx';

const imageRoot = `${import.meta.env.BASE_URL}images/`;

const benefits = [
  {
    title: 'Fast & Free Delivery',
    copy: 'Free shipping on all orders over $100. Delivered in 48 hours or less.',
    tone: 'purple',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
    tone: 'green',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Premium Quality',
    copy: 'We source only the best products from top global brands.',
    tone: 'amber',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="8" r="7" />
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
      </svg>
    ),
  },
  {
    title: '24/7 Support',
    copy: 'Our customer support team is available round the clock.',
    tone: 'cyan',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">Discover Premium Tech &amp; Gear.</h1>
          <p>Upgrade your lifestyle with our curated collection of top-tier electronics, wearables, and accessories. Fast shipping and guaranteed quality.</p>
          <div className="hero-actions">
            <Link className="button button-gradient" to="/products">Shop Now <span aria-hidden="true">→</span></Link>
            <Link className="button button-secondary" to="/categories">Explore Categories</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img
            className="hero-image"
            src={`${imageRoot}studio-headphones.jpg`}
            alt="Premium wireless headphones on a studio stand"
            width="960"
            height="960"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="home-section" id="categories" aria-labelledby="categories-title" tabIndex={-1}>
        <div className="section-header">
          <div>
            <h2 id="categories-title">Shop by Category</h2>
            <p className="section-sub">Find exactly what you need quickly.</p>
          </div>
          <Link className="text-link" to="/categories">All Categories <span aria-hidden="true">→</span></Link>
        </div>
        <CatalogFeedback request={categories} label="categories" empty={!departments.length && 'No categories yet.'} />
        {departments.length > 0 && <CategoryGrid departments={departments} />}
      </section>

      <section className="home-section" id="featured" aria-labelledby="featured-title" tabIndex={-1}>
        <div className="section-header">
          <div>
            <h2 id="featured-title">Trending Products</h2>
            <p className="section-sub">Our most popular items this week.</p>
          </div>
          <Link className="text-link" to="/products">View All <span aria-hidden="true">→</span></Link>
        </div>
        <CatalogFeedback request={productList} label="trending products" empty={!products.length && 'No products yet.'} />
        {products.length > 0 && (
          <ul className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} shop={shop} titleAs="h3" />
            ))}
          </ul>
        )}
      </section>

      {offers.length > 0 && (
        <section className="home-section" aria-labelledby="offers-title">
          <div className="section-header">
            <div>
              <h2 id="offers-title">Special Offers &amp; Promotions <span className="promo-mark" aria-hidden="true">%</span></h2>
              <p className="section-sub">Don&apos;t miss these limited-time deals.</p>
            </div>
          </div>
          <ul className="product-grid offers-grid">
            {offers.map((product) => (
              <ProductCard key={product.id} product={product} shop={shop} titleAs="h3" />
            ))}
          </ul>
        </section>
      )}

      <section className="home-section" aria-labelledby="guide-title">
        <div className="section-header centered">
          <h2 id="guide-title">Why Choose E-Shop?</h2>
          <p className="section-sub">We deliver an unmatched premium shopping experience.</p>
        </div>
        <ul className="benefit-grid">
          {benefits.map(({ title, copy, tone, icon }) => (
            <li key={title} className="benefit-card">
              <span className={`benefit-icon tone-${tone}`}>{icon}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="customer-title">
        <div className="section-header centered">
          <h2 id="customer-title">What Our Customers Say</h2>
          <p className="section-sub">Trusted by thousands of happy shoppers.</p>
        </div>
        <ul className="testimonial-grid">
          {testimonials.map(({ id, initials, name, role, quote }) => (
            <li key={id} className="testimonial-card">
              <p className="stars" aria-label="5 out of 5 stars">★★★★★</p>
              <blockquote>&ldquo;{quote}&rdquo;</blockquote>
              <div className="testimonial-author">
                <span className="avatar-badge" aria-hidden="true">{initials}</span>
                <div>
                  <strong>{name}</strong>
                  <span>{role}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
