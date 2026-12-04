import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CatalogFeedback, QuantityPicker } from '../components/CatalogUI.jsx';
import { formatPrice } from '../data/formatPrice.js';

function EmptyState({ message }) {
  return (
    <div className="route-panel empty-state">
      <p>{message}</p>
      <Link className="button button-gradient" to="/products">Continue Shopping</Link>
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

  return (
    <section className="route-page">
      <h1 ref={title} tabIndex={-1}>My Wishlist</h1>
      <p className="page-description">Your saved favorite items ({shop.wishlist.length}).</p>
      {!shop.wishlist.length && <EmptyState message="Your wishlist is empty." />}
      {shop.wishlist.length > 0 && <CatalogFeedback request={productList} label="saved products" />}
      {productList.status === 'ready' && shop.unavailableWishlistItems > 0 && (
        <UnavailableItems list="wishlist" onRemove={() => {
          title.current.focus();
          shop.removeUnavailableWishlistItems();
        }} />
      )}
      {saved.length > 0 && (
        <div className="route-panel table-wrap">
          <table className="store-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {saved.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="table-product">
                      <img src={product.imageUrl} width="56" height="56" alt="" />
                      <Link className="text-link" to={`/product/${product.id}`}>{product.name}</Link>
                    </div>
                  </td>
                  <td>{formatPrice(product.price)}</td>
                  <td><span className="stock-pill">In Stock</span></td>
                  <td>
                    <div className="card-actions">
                      <button
                        className="button button-gradient"
                        type="button"
                        onClick={() => {
                          shop.addToCart(product, 1);
                          shop.toggleWishlist(product);
                        }}
                      >
                        Move to Cart
                      </button>
                      <button
                        className="button button-secondary"
                        type="button"
                        onClick={() => {
                          title.current.focus();
                          shop.toggleWishlist(product);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">
            <Link className="text-link" to="/products">Continue Shopping</Link>
          </div>
        </div>
      )}
    </section>
  );
}

export function CartPage({ shop, productList }) {
  const title = useRef(null);
  const tax = Math.round(shop.subtotal * 0.2);
  const total = shop.subtotal + tax;

  return (
    <section className="route-page">
      <h1 ref={title} tabIndex={-1}>Shopping Cart</h1>
      <p className="page-description">Review your items before checkout.</p>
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
                    <QuantityPicker
                      product={product}
                      quantity={shop.cart[product.id]}
                      onChange={(quantity) => shop.setQuantity(product, quantity)}
                    />
                    <button
                      className="button button-secondary"
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => { title.current.focus(); shop.setQuantity(product, 0); }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong>{formatPrice(product.price * shop.cart[product.id])}</strong>
              </li>
            ))}
          </ul>
          <div className="route-panel order-summary">
            <h2>Order Summary</h2>
            <dl className="summary-list">
              <div><dt>Subtotal</dt><dd>{formatPrice(shop.subtotal)}</dd></div>
              <div><dt>TVA (20%)</dt><dd>{formatPrice(tax)}</dd></div>
              <div><dt>Shipping</dt><dd>Free</dd></div>
              <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            {shop.unavailableCartItems === 0 && (
              <Link className="button button-gradient full-width" to="/checkout">Proceed to Checkout</Link>
            )}
            <Link className="text-link" to="/products">Continue Shopping</Link>
          </div>
        </div>
      )}
    </section>
  );
}

export function CheckoutPage({ shop, productList, auth }) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const tax = Math.round(shop.subtotal * 0.2);
  const total = shop.subtotal + tax;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!auth.user) {
      setError('Please sign in to place your order.');
      return;
    }
    const form = new FormData(event.currentTarget);
    const shipping = {
      fullName: String(form.get('fullName') || '').trim(),
      phone: String(form.get('phone') || '').trim(),
      address: String(form.get('address') || '').trim(),
      city: String(form.get('city') || '').trim(),
      postalCode: String(form.get('postalCode') || '').trim(),
    };

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: shop.cartItems.map((product) => ({
            productId: product.id,
            quantity: shop.cart[product.id],
          })),
          shipping,
          paymentMethod,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error?.message || 'Unable to place your order.');
        return;
      }
      shop.clearCart();
      navigate(`/invoice/${data.order.id}`);
    } catch {
      setError('Unable to reach the order service.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="route-page">
      <h1>Checkout</h1>
      <p className="page-description">Complete your order.</p>
      {shop.cartCount === 0 && <EmptyState message="Add a product to your cart before checkout." />}
      {shop.cartCount > 0 && <CatalogFeedback request={productList} label="checkout products" />}
      {productList.status === 'ready' && shop.unavailableCartItems > 0 && (
        <div className="route-panel empty-state">
          <p>Remove unavailable products from your cart to complete checkout.</p>
          <Link className="button button-secondary" to="/cart">Back to cart</Link>
        </div>
      )}
      {shop.cartItems.length > 0 && shop.unavailableCartItems === 0 && (
        <form className="shopping-layout" onSubmit={handleSubmit}>
          <div className="checkout-forms">
            <div className="route-panel preview-form">
              <h2>1. Shipping Information</h2>
              <label>
                Full Name
                <input name="fullName" type="text" defaultValue={auth.user?.name || ''} required />
              </label>
              <label>
                Phone Number
                <input name="phone" type="tel" required />
              </label>
              <label>
                Address
                <input name="address" type="text" required />
              </label>
              <div className="two-col-fields">
                <label>
                  City
                  <input name="city" type="text" required />
                </label>
                <label>
                  Postal Code
                  <input name="postalCode" type="text" required />
                </label>
              </div>
            </div>

            <div className="route-panel preview-form">
              <h2>2. Payment Method</h2>
              <label className="radio-card">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                />
                <span>
                  <strong>Credit Card</strong>
                  <small>Simulated card checkout (no real charge)</small>
                </span>
              </label>
              {paymentMethod === 'card' && (
                <div className="card-fields">
                  <label>
                    Card Number
                    <input name="cardNumber" type="text" placeholder="4242 •••• •••• 4242" required />
                  </label>
                  <div className="two-col-fields">
                    <label>
                      MM/YY
                      <input name="cardExpiry" type="text" placeholder="12/28" required />
                    </label>
                    <label>
                      CVC
                      <input name="cardCvc" type="text" placeholder="123" required />
                    </label>
                  </div>
                </div>
              )}
              <label className="radio-card">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when you receive your order</small>
                </span>
              </label>
            </div>
          </div>

          <div className="route-panel order-summary">
            <h2>Order Summary</h2>
            <ul className="checkout-lines">
              {shop.cartItems.map((product) => (
                <li key={product.id}>
                  <span>{product.name} × {shop.cart[product.id]}</span>
                  <strong>{formatPrice(product.price * shop.cart[product.id])}</strong>
                </li>
              ))}
            </ul>
            <dl className="summary-list">
              <div><dt>Subtotal</dt><dd>{formatPrice(shop.subtotal)}</dd></div>
              <div><dt>TVA (20%)</dt><dd>{formatPrice(tax)}</dd></div>
              <div><dt>Shipping</dt><dd>Free</dd></div>
              <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            {!auth.user && (
              <p className="page-description">
                <Link className="text-link" to="/login">Sign in</Link> or <Link className="text-link" to="/register">register</Link> to confirm your order.
              </p>
            )}
            {error && <p className="form-status" role="alert">{error}</p>}
            <button className="button button-gradient full-width" type="submit" disabled={submitting}>
              {submitting ? 'Confirming Order...' : 'Confirm Order'}
            </button>
            <Link className="text-link" to="/cart">Back to cart</Link>
          </div>
        </form>
      )}
    </section>
  );
}
