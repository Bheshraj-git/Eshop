import React, { useRef, useState } from 'react';
import { categories, products } from '../data/sampleCatalog.js';

const categoryDescriptions = {
  Electronics: 'Audio and everyday tech',
  Wearables: 'Tech you can take anywhere',
  Gaming: 'Gear for your next session',
  Furniture: 'A more comfortable workspace',
};

const offers = products.filter((product) => product.previousPrice);
const imageRoot = `${import.meta.env.BASE_URL}images/`;

export default function HomePage() {
  const [category, setCategory] = useState('All');
  const [bag, setBag] = useState({});
  const [bagMessage, setBagMessage] = useState('');
  const bagSummary = useRef(null);
  const visibleProducts = category === 'All'
    ? products
    : products.filter((product) => product.category === category);
  const bagCount = Object.values(bag).reduce((total, quantity) => total + quantity, 0);

  function addToBag(product) {
    setBag((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + 1 }));
    setBagMessage(`${product.name} added. ${bagCount + 1} in your sample bag.`);
  }

  function removeFromBag(product) {
    bagSummary.current.focus();
    setBag((current) => {
      const next = { ...current };
      delete next[product.id];
      return next;
    });
    setBagMessage(`${product.name} removed from your sample bag.`);
  }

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
        <ul className="category-grid">
          {categories.slice(1).map((option) => (
            <li key={option}>
              <a className="category-tile" href="#featured" onClick={() => setCategory(option)}>
                <strong>{option} <span aria-hidden="true">↗</span></strong>
                <span>{categoryDescriptions[option]}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" id="featured" aria-labelledby="featured-title" tabIndex={-1}>
        <div className="featured-heading">
          <div>
            <h2 id="featured-title">Featured products</h2>
            <p className="featured-note">Sample products and prices</p>
          </div>
          <details className="sample-bag">
            <summary ref={bagSummary}>Sample bag ({bagCount})</summary>
            {bagCount > 0 ? (
              <ul>
                {products.filter((product) => bag[product.id]).map((product) => (
                  <li key={product.id}>
                    <span>{product.name} × {bag[product.id]}</span>
                    <button type="button" onClick={() => removeFromBag(product)} aria-label={`Remove ${product.name}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p>Your bag is empty.</p>}
          </details>
        </div>
        <p className="visually-hidden" role="status">{bagMessage}</p>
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
            <li className="product-card" key={product.id}>
              <img src={`${imageRoot}${product.image}`} alt="" width="640" height="640" loading="lazy" />
              <div className="product-info">
                <p className="product-category">{product.category}</p>
                <h3>{product.name}</h3>
                <p className="product-price">
                  {product.price}
                  {product.previousPrice && (
                    <del><span className="visually-hidden">Previous price </span>{product.previousPrice}</del>
                  )}
                </p>
                <button className="button button-secondary" type="button" onClick={() => addToBag(product)}
                  aria-label={`Add ${product.name} to sample bag`}>
                  Add to bag
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section offers" aria-labelledby="offers-title">
        <h2 id="offers-title">Current offers</h2>
        <ul className="offer-grid">
          {offers.map((product) => (
            <li key={product.id}>
              <a href="#featured" className="offer-tile" onClick={() => setCategory(product.category)}>
                <strong>{product.name}</strong>
                <span>Now {product.price} <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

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
