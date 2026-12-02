import React, { useRef } from 'react';
import { Link } from 'react-router';
import { ProductCard, QuantityPicker } from '../components/CatalogUI.jsx';
import { formatPrice, products } from '../data/sampleCatalog.js';

function EmptyState({ message }) {
  return (
    <div className="route-panel empty-state">
      <p>{message}</p>
      <Link className="button" to="/products">Browse products</Link>
    </div>
  );
}

export function WishlistPage({ shop }) {
  const title = useRef(null);
  const saved = products.filter(({ id }) => shop.wishlist.includes(id));
  const wishlistActions = {
    ...shop,
    toggleWishlist(product) {
      title.current.focus();
      shop.toggleWishlist(product);
    },
  };

  return (
    <section className="route-page">
      <h1 ref={title} tabIndex={-1}>Wishlist</h1>
      <p className="page-description">Products saved in this browser.</p>
      {saved.length ? (
        <ul className="product-grid">{saved.map((product) => <ProductCard key={product.id} product={product} shop={wishlistActions} />)}</ul>
      ) : <EmptyState message="Your wishlist is empty." />}
    </section>
  );
}

export function CartPage({ shop }) {
  const title = useRef(null);

  return (
    <section className="route-page">
      <h1 ref={title} tabIndex={-1}>Cart</h1>
      <p className="page-description">Manage the sample products in your cart.</p>
      {shop.cartItems.length ? (
        <div className="shopping-layout">
          <ul className="shopping-list">
            {shop.cartItems.map((product) => (
              <li key={product.id} className="route-panel shopping-line">
                <img src={product.imageUrl} width="96" height="96" alt="" />
                <div>
                  <h2><Link to={`/product/${product.id}`}>{product.name}</Link></h2>
                  <p className="page-description">{formatPrice(product.price)} each</p>
                  <div className="card-actions">
                    <QuantityPicker product={product} quantity={shop.cart[product.id]}
                      onChange={(quantity) => shop.setQuantity(product, quantity)} />
                    <button className="button button-secondary" type="button" aria-label={`Remove ${product.name}`}
                      onClick={() => { title.current.focus(); shop.setQuantity(product, 0); }}>Remove</button>
                  </div>
                </div>
                <strong>{formatPrice(product.price * shop.cart[product.id])}</strong>
              </li>
            ))}
          </ul>
          <div className="route-panel order-summary">
            <h2>Cart summary</h2>
            <p>{shop.cartCount} {shop.cartCount === 1 ? 'item' : 'items'}</p>
            <p>Subtotal <strong>{formatPrice(shop.subtotal)}</strong></p>
            <Link className="button" to="/checkout">Review checkout</Link>
          </div>
        </div>
      ) : <EmptyState message="Your cart is empty." />}
    </section>
  );
}

export function CheckoutPage({ shop }) {
  return (
    <section className="route-page">
      <h1>Checkout</h1>
      {shop.cartItems.length ? (
        <div className="route-panel order-summary checkout-summary">
          <h2>Order preview</h2>
          <ul className="checkout-lines">
            {shop.cartItems.map((product) => (
              <li key={product.id}>
                <span>{product.name} × {shop.cart[product.id]}</span>
                <strong>{formatPrice(product.price * shop.cart[product.id])}</strong>
              </li>
            ))}
          </ul>
          <p>Subtotal <strong>{formatPrice(shop.subtotal)}</strong></p>
          <p className="page-description">Ordering and payments are unavailable in this frontend preview.</p>
          <Link className="button button-secondary" to="/cart">Back to cart</Link>
        </div>
      ) : <EmptyState message="Add a product to your cart before checkout." />}
    </section>
  );
}
