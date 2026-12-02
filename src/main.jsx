import React, { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const categories = ['All', 'Electronics', 'Wearables', 'Gaming', 'Furniture'];

const products = [
  { name: 'Studio Wireless Headphones', category: 'Electronics', price: '$349.99' },
  { name: 'Slim Smart Watch', category: 'Wearables', price: '$299.50' },
  { name: 'Mechanical Gaming Keyboard', category: 'Gaming', price: '$129.00' },
  { name: 'Mesh Office Chair', category: 'Furniture', price: '$199.99' },
];

function HomePage() {
  const [category, setCategory] = useState('All');
  const visibleProducts = category === 'All'
    ? products
    : products.filter((product) => product.category === category);

  return (
    <>
      <header className="site-header" id="top">
        <div className="container header-inner">
          <a className="wordmark" href="#top">Eshop<span>.</span></a>
          <nav aria-label="Main navigation">
            <a href="#top" aria-current="page">Home</a>
            <a href="#featured">Featured</a>
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Tech and gear for everyday life.</h1>
            <p>Explore electronics, wearables, gaming gear, and workspace essentials.</p>
            <a className="button" href="#featured">Browse featured products</a>
          </div>
          <img
            className="hero-image"
            src={`${import.meta.env.BASE_URL}images/studio-headphones.jpg`}
            alt="Graphite over-ear headphones on a dark teal display stand"
            width="960"
            height="960"
            fetchPriority="high"
          />
        </section>

        <section className="featured" id="featured" aria-labelledby="featured-title">
          <h2 id="featured-title">Featured products</h2>
          <p className="featured-note">Sample products and prices</p>
          <fieldset className="filters">
            <legend className="visually-hidden">Filter by category</legend>
            {categories.map((option) => (
              <label className="filter" key={option}>
                <input
                  className="visually-hidden"
                  type="radio"
                  name="category"
                  value={option}
                  checked={category === option}
                  onChange={() => setCategory(option)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <p className="visually-hidden" role="status">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'} shown
          </p>
          <ul className="product-grid">
            {visibleProducts.map((product) => (
              <li className="product-card" key={product.name}>
                <p className="product-category">{product.category}</p>
                <h3>{product.name}</h3>
                <p className="product-price">{product.price}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">Eshop</div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HomePage />
  </StrictMode>,
);
