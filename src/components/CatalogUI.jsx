import React, { useRef } from 'react';
import { Link } from 'react-router';
import { formatPrice } from '../data/formatPrice.js';
import { MAX_QUANTITY } from '../useShop.js';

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
        const label = <><strong>{name} <span aria-hidden="true">↗</span></strong><span>{description}</span></>;
        return (
          <li key={id}>
            {onSelect ? (
              <a className="category-tile" href="#featured" onClick={() => onSelect(id)}>{label}</a>
            ) : (
              <Link className="category-tile" to={`/products?category=${id}`}>{label}</Link>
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
      {formatPrice(product.price)}
      {product.previousPrice && (
        <del><span className="visually-hidden">Previous price </span>{formatPrice(product.previousPrice)}</del>
      )}
    </p>
  );
}

export function SaveButton({ product, shop }) {
  const saved = shop.wishlist.includes(product.id);
  return (
    <button className="button button-secondary" type="button" aria-pressed={saved}
      aria-label={`Save to wishlist: ${product.name}`} onClick={() => shop.toggleWishlist(product)}>
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}

export function ProductCard({ product, shop, titleAs: Title = 'h2' }) {
  const full = shop.cart[product.id] >= MAX_QUANTITY;
  return (
    <li className="product-card">
      <img src={product.imageUrl} alt="" width="640" height="640" loading="lazy" />
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <Title className="product-title"><Link to={`/product/${product.id}`}>{product.name}</Link></Title>
        <ProductPrice product={product} />
        <div className="card-actions">
          <button className="button button-secondary" type="button" aria-disabled={full}
            onClick={() => { if (!full) shop.addToCart(product); }}
            aria-label={`${full ? 'Limit reached for' : 'Add to cart:'} ${product.name}`}>
            {full ? 'Limit reached' : 'Add to cart'}
          </button>
          <SaveButton product={product} shop={shop} />
        </div>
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
