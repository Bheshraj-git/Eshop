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

  if (!active) return null;

  return (
    <div ref={status} tabIndex={-1} className={loading ? undefined : 'card'} style={loading ? undefined : { padding: '28px', marginBottom: '20px' }}>
      {loading && (
        <div role="status" aria-label={`Loading ${label}`}>
          <div className="spinner" />
          <span className="visually-hidden">Loading {label}…</span>
        </div>
      )}
      {failed && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
          <p role="alert">Could not load {label}.</p>
          <button
            className="btn btn-secondary btn-sm"
            type="button"
            onClick={() => {
              status.current?.focus();
              request.retry();
            }}
          >
            Retry<span className="visually-hidden"> loading {label}</span>
          </button>
        </div>
      )}
      {!loading && !failed && empty && <p role="status" style={{ color: 'var(--text-muted)' }}>{empty}</p>}
    </div>
  );
}

export function CategoryGrid({ departments, onSelect }) {
  return (
    <div className="grid-4">
      {departments.map(({ id, name, description, image }) => {
        const bgImage = image
          ? (/^https?:\/\//i.test(image) ? image : `${imageRoot}${image}`)
          : (categoryImages[id] || `${imageRoot}studio-headphones.jpg`);
        const content = (
          <>
            <img src={bgImage} alt={name} loading="lazy" />
            <div className="category-card-overlay">
              <h3>{name}</h3>
              <span>{description}</span>
            </div>
          </>
        );
        return onSelect ? (
          <a key={id} className="category-card fade-in" href="#featured" onClick={() => onSelect(id)}>{content}</a>
        ) : (
          <Link key={id} className="category-card fade-in" to={`/products?category=${id}`}>{content}</Link>
        );
      })}
    </div>
  );
}

export function ProductPrice({ product }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
      <span className="price" style={{ color: 'var(--primary-light)', fontWeight: 700, fontSize: '1.15rem' }}>
        {formatPrice(product.price)}
      </span>
      {product.previousPrice && (
        <del className="old-price" style={{ color: 'var(--text-dim)', fontSize: '.88rem' }}>
          <span className="visually-hidden">Previous price </span>{formatPrice(product.previousPrice)}
        </del>
      )}
    </div>
  );
}

export function SaveButton({ product, shop, iconOnly = false }) {
  const saved = shop.wishlist.includes(product.id);
  return (
    <button
      className={iconOnly ? (saved ? 'wishlist-btn active' : 'wishlist-btn') : 'btn btn-secondary'}
      type="button"
      aria-pressed={saved}
      aria-label={`Save to wishlist: ${product.name}`}
      onClick={() => shop.toggleWishlist(product)}
    >
      {iconOnly ? (
        <svg width="17" height="17" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ) : (saved ? 'Saved' : 'Save')}
    </button>
  );
}

export function ProductCard({ product, shop, titleAs: Title = 'h3' }) {
  const full = shop.cart[product.id] >= MAX_QUANTITY;
  const discount = discountPercent(product);

  return (
    <article className="product-card fade-in">
      <div className="img-wrap">
        <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true">
          <img src={product.imageUrl} alt="" width="500" height="500" loading="lazy" />
        </Link>
        {discount > 0 && <span className="badge-sale">-{discount}%</span>}
        <SaveButton product={product} shop={shop} iconOnly />
      </div>
      <div className="card-body">
        <div style={{ color: 'var(--text-muted)', fontSize: '.8rem', marginBottom: '4px' }}>
          {product.category}
        </div>
        <Title style={{ fontSize: '1.1rem', marginBottom: '8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </Title>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <span className="price">{formatPrice(product.price)}</span>
          {product.previousPrice && <span className="old-price">{formatPrice(product.previousPrice)}</span>}
        </div>
        <button
          className="btn btn-outline"
          style={{ width: '100%', justifyContent: 'center' }}
          type="button"
          aria-disabled={full}
          onClick={() => { if (!full) shop.addToCart(product); }}
          aria-label={`${full ? 'Limit reached for' : 'Add to cart:'} ${product.name}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {full ? 'Limit reached' : 'Add to Cart'}
        </button>
      </div>
    </article>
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
