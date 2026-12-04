import React, { useRef } from 'react';
import { Link } from 'react-router';
import { formatPrice } from '../data/formatPrice.js';
import { MAX_QUANTITY } from '../useShop.js';

const imageRoot = `${import.meta.env.BASE_URL}images/`;
const categoryImages = {
  c1: `${imageRoot}studio-headphones.jpg`,
  c2: `${imageRoot}slim-smart-watch.jpg`,
  c3: `${imageRoot}gaming-keyboard.jpg`,
  c4: `${imageRoot}mesh-office-chair.jpg`,
};

export function discountPercent(product) {
  if (!product.previousPrice || product.previousPrice <= product.price) return 0;
  return Math.round(((product.previousPrice - product.price) / product.previousPrice) * 100);
}

export function CatalogFeedback({ request, label, empty }) {
  const status = useRef(null);
  const loading = request.status === 'loading';
  const failed = request.status === 'error';
  const active = loading || failed || Boolean(empty);

  return (
    <div ref={status} tabIndex={-1} className={active ? 'route-panel empty-state' : undefined}>
      {loading && <p role="status">Loading {label}…</p>}
      {failed && (
        <>
          <p role="alert">Could not load {label}.</p>
          <button className="button button-secondary" type="button" onClick={() => {
            status.current.focus();
            request.retry();
          }}>Retry<span className="visually-hidden"> loading {label}</span></button>
        </>
      )}
      {!loading && !failed && empty && <p role="status">{empty}</p>}
    </div>
  );
}

export function CategoryGrid({ departments, onSelect }) {
  return (
    <ul className="category-grid">
      {departments.map(({ id, name, description }) => {
        const bgImage = categoryImages[id] || `${imageRoot}studio-headphones.jpg`;
        const content = (
          <>
            <img src={bgImage} alt="" loading="lazy" />
            <div className="category-overlay">
              <strong>{name}</strong>
              <span>{description}</span>
            </div>
          </>
        );
        return (
          <li key={id}>
            {onSelect ? (
              <a className="category-tile" href="#featured" onClick={() => onSelect(id)}>{content}</a>
            ) : (
              <Link className="category-tile" to={`/products?category=${id}`}>{content}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ProductPrice({ product }) {
  return (
    <p className="product-price">
      <span className="price-current">{formatPrice(product.price)}</span>
      {product.previousPrice && (
        <del><span className="visually-hidden">Previous price </span>{formatPrice(product.previousPrice)}</del>
      )}
    </p>
  );
}

export function SaveButton({ product, shop, iconOnly = false }) {
  const saved = shop.wishlist.includes(product.id);
  return (
    <button
      className={iconOnly ? 'wishlist-badge-btn' : 'button button-secondary'}
      type="button"
      aria-pressed={saved}
      aria-label={`Save to wishlist: ${product.name}`}
      onClick={() => shop.toggleWishlist(product)}
    >
      {iconOnly ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ) : (saved ? 'Saved' : 'Save')}
    </button>
  );
}

export function ProductCard({ product, shop, titleAs: Title = 'h2' }) {
  const full = shop.cart[product.id] >= MAX_QUANTITY;
  const discount = discountPercent(product);

  return (
    <li className="product-card">
      <div className="product-media">
        <img src={product.imageUrl} alt="" width="640" height="640" loading="lazy" />
        {discount > 0 && <span className="discount-pill">-{discount}%</span>}
        <SaveButton product={product} shop={shop} iconOnly />
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <Title className="product-title"><Link to={`/product/${product.id}`}>{product.name}</Link></Title>
        <p className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
          <span className="star-glyph" aria-hidden="true">★</span> {product.rating.toFixed(1)}
          {product.reviewCount > 0 && <span className="review-count"> ({product.reviewCount})</span>}
        </p>
        <ProductPrice product={product} />
        <button
          className="button button-secondary add-cart-btn"
          type="button"
          aria-disabled={full}
          onClick={() => { if (!full) shop.addToCart(product); }}
          aria-label={`${full ? 'Limit reached for' : 'Add to cart:'} ${product.name}`}
        >
          {full ? 'Limit reached' : 'Add to Cart'}
        </button>
      </div>
    </li>
  );
}

export function QuantityPicker({ product, quantity, onChange, max = MAX_QUANTITY }) {
  const atMinimum = quantity <= 1;
  const atMaximum = quantity >= max;

  return (
    <div className="quantity-picker" role="group" aria-label={`Quantity for ${product.name}`}>
      <button type="button" aria-label={`Decrease quantity for ${product.name}`} aria-disabled={atMinimum}
        onClick={() => { if (!atMinimum) onChange(quantity - 1); }}>−</button>
      <output aria-label="Quantity">{quantity}</output>
      <button type="button" aria-label={`Increase quantity for ${product.name}`} aria-disabled={atMaximum}
        onClick={() => { if (!atMaximum) onChange(quantity + 1); }}>+</button>
    </div>
  );
}
