import React, { useRef } from 'react';
import { Link } from 'react-router';
import { CatalogFeedback, ProductCard, QuantityPicker } from '../components/CatalogUI.jsx';
import { formatPrice } from '../data/formatPrice.js';

function EmptyState({ message }) {
  return (
    <div className="route-panel empty-state">
      <p>{message}</p>
      <Link className="button" to="/products">Browse products</Link>
    </div>
  );
}

function UnavailableItems({ list, onRemove }) {
  return (
    <div className="route-panel empty-state">
      <p>Some products in your {list} are unavailable.</p>
      <button className="button button-secondary" type="button" onClick={onRemove}>Remove unavailable items</button>
    </div>
  );
}

export function WishlistPage({ shop, productList }) {
  const title = useRef(null);
  const saved = shop.wishlistItems;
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
      {!shop.wishlist.length && <EmptyState message="Your wishlist is empty." />}
      {shop.wishlist.length > 0 && <CatalogFeedback request={productList} label="saved products" />}
      {saved.length > 0 && (
        <ul className="product-grid">{saved.map((product) => <ProductCard key={product.id} product={product} shop={wishlistActions} />)}</ul>
      )}
      {productList.status === 'ready' && shop.unavailableWishlistItems > 0 && (
        <UnavailableItems list="wishlist" onRemove={() => {
          title.current.focus();
          shop.removeUnavailableWishlistItems();
        }} />
      )}
    </section>
  );
}

export function CartPage({ shop, productList }) {
  const title = useRef(null);

  return (
    <section className="route-page">
      <h1 ref={title} tabIndex={-1}>Cart</h1>
      <p className="page-description">Manage the products in your cart.</p>
      {shop.cartCount === 0 && <EmptyState message="Your cart is empty." />}
      {shop.cartCount > 0 && <CatalogFeedback request={productList} label="cart products" />}
      {productList.status === 'ready' && shop.unavailableCartItems > 0 && (
        <UnavailableItems list="cart" onRemove={() => {
          title.current.focus();
          shop.removeUnavailableCartItems();
        }} />
      )}
      {shop.cartItems.length > 0 && (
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
            {shop.unavailableCartItems === 0 && <Link className="button" to="/checkout">Review checkout</Link>}
          </div>
        </div>
      )}
    </section>
  );
}

export function CheckoutPage({ shop, productList }) {
  return (
    <section className="route-page">
      <h1>Checkout</h1>
      {shop.cartCount === 0 && <EmptyState message="Add a product to your cart before checkout." />}
      {shop.cartCount > 0 && <CatalogFeedback request={productList} label="checkout products" />}
      {productList.status === 'ready' && shop.unavailableCartItems > 0 && (
        <div className="route-panel empty-state">
          <p>Remove unavailable products from your cart to review checkout.</p>
          <Link className="button button-secondary" to="/cart">Back to cart</Link>
        </div>
      )}
      {shop.cartItems.length > 0 && shop.unavailableCartItems === 0 && (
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
      )}
    </section>
  );
}
