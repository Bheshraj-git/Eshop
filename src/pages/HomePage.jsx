import React, { useRef, useState } from 'react';
import { Link } from 'react-router';
import { CatalogFeedback, CategoryGrid, ProductCard } from '../components/CatalogUI.jsx';
import { formatPrice } from '../data/formatPrice.js';

const imageRoot = `${import.meta.env.BASE_URL}images/`;

export default function HomePage({ shop, catalog }) {
  const [category, setCategory] = useState('');
  const bagSummary = useRef(null);
  const { categories, departments, productList, products } = catalog;
  const visibleProducts = category ? products.filter((product) => product.categoryId === category) : products;
  const offers = products.filter((product) => product.previousPrice);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">Tech and gear for everyday life.</h1>
          <p>Explore electronics, wearables, gaming gear, and workspace essentials.</p>
          <div className="hero-actions">
            <a className="button" href="#featured">Browse featured products</a>
            <a className="button button-secondary" href="#categories">Browse categories</a>
          </div>
        </div>
        <img
          className="hero-image"
          src={`${imageRoot}studio-headphones.jpg`}
          alt="Graphite over-ear headphones on a dark teal display stand"
          width="960"
          height="960"
          fetchPriority="high"
        />
      </section>

      <section className="home-section" id="categories" aria-labelledby="categories-title" tabIndex={-1}>
        <h2 id="categories-title">Shop by category</h2>
        <CatalogFeedback request={categories} label="categories" empty={!departments.length && 'No categories yet.'} />
        {departments.length > 0 && <CategoryGrid departments={departments} onSelect={setCategory} />}
      </section>

      <section className="home-section" id="featured" aria-labelledby="featured-title" tabIndex={-1}>
        <div className="featured-heading">
          <div>
            <h2 id="featured-title">Featured products</h2>
            <Link className="text-link" to="/products">Browse the full catalog</Link>
          </div>
          <details className="sample-bag">
            <summary ref={bagSummary}>Sample bag ({shop.cartCount})</summary>
            {shop.cartItems.length > 0 ? (
              <>
                <ul>
                  {shop.cartItems.map((product) => (
                    <li key={product.id}>
                      <span>{product.name} × {shop.cart[product.id]}</span>
                      <button type="button" onClick={() => {
                        bagSummary.current.focus();
                        shop.setQuantity(product, 0);
                      }} aria-label={`Remove ${product.name}`}>
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
                <p><Link className="text-link" to="/cart">Open cart</Link></p>
              </>
            ) : shop.cartCount > 0 ? (
              <p><Link className="text-link" to="/cart">View saved items</Link></p>
            ) : <p>Your bag is empty.</p>}
          </details>
        </div>
        <fieldset className="filters">
          <legend className="visually-hidden">Filter by category</legend>
          {[{ id: '', name: 'All' }, ...departments].map(({ id, name }) => (
            <label className="filter" key={id}>
              <input
                className="visually-hidden"
                type="radio"
                name="category"
                value={id}
                checked={category === id}
                onChange={() => setCategory(id)}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        <CatalogFeedback request={productList} label="featured products"
          empty={!visibleProducts.length && 'No featured products match this category.'} />
        {visibleProducts.length > 0 && (
          <>
            <p className="visually-hidden" role="status">
              {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'} shown
            </p>
            <ul className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} shop={shop} titleAs="h3" />
              ))}
            </ul>
          </>
        )}
      </section>

      {offers.length > 0 && <section className="home-section offers" aria-labelledby="offers-title">
        <h2 id="offers-title">Current offers</h2>
        <ul className="offer-grid">
          {offers.map((product) => (
            <li key={product.id}>
              <a href="#featured" className="offer-tile" onClick={() => setCategory(product.categoryId)}>
                <strong>{product.name}</strong>
                <span>Now {formatPrice(product.price)} <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>}

      <section className="home-section shopping-guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Why shop with Eshop?</h2>
        <ul className="guide-grid">
          <li><h3>Gear for work and play</h3><p>Find audio, wearables, gaming gear, and workspace essentials in one place.</p></li>
          <li><h3>Easy category browsing</h3><p>Jump from any category straight to its featured products.</p></li>
          <li><h3>Prices at a glance</h3><p>See current and previous prices together on featured offers.</p></li>
        </ul>
      </section>

      <section className="home-section customer-notes" aria-labelledby="customer-title">
        <h2 id="customer-title">Customer stories</h2>
        <p className="featured-note">Illustrative reviews for the storefront preview</p>
        <div className="review-grid">
          <blockquote>The category links took me straight to the gear I was looking for.</blockquote>
          <blockquote>Seeing both prices on the card made the featured deals easy to spot.</blockquote>
        </div>
      </section>
    </>
  );
}
