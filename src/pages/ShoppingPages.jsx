import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CatalogFeedback, QuantityPicker } from '../components/CatalogUI.jsx';
import { formatPrice } from '../data/formatPrice.js';

function EmptyState({ message }) {
  return (
    <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '1.05rem' }}>{message}</p>
      <Link className="btn btn-primary" to="/products">Continue Shopping</Link>
    </div>
  );
}

function UnavailableItems({ list, onRemove }) {
  return (
    <div className="card" style={{ padding: '24px', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
      <p style={{ color: 'var(--warning)' }}>Some products in your {list} are unavailable.</p>
      <button className="btn btn-secondary btn-sm" type="button" onClick={onRemove}>Remove unavailable items</button>
    </div>
  );
}

export function WishlistPage({ shop, productList }) {
  const title = useRef(null);
  const saved = shop.wishlistItems;

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1 ref={title} tabIndex={-1}>My Wishlist</h1>
          <p>Your saved favorite items ({shop.wishlist.length}).</p>
        </div>

        {!shop.wishlist.length && <EmptyState message="Your wishlist is empty." />}
        {shop.wishlist.length > 0 && <CatalogFeedback request={productList} label="saved products" />}
        {productList.status === 'ready' && shop.unavailableWishlistItems > 0 && (
          <UnavailableItems
            list="wishlist"
            onRemove={() => {
              title.current?.focus();
              shop.removeUnavailableWishlistItems();
            }}
          />
        )}

        {saved.length > 0 && (
          <div className="card table-wrap fade-in">
            <table>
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <img
                          src={product.imageUrl}
                          width="56"
                          height="56"
                          alt=""
                          style={{ borderRadius: '10px', objectFit: 'cover' }}
                        />
                        <Link className="text-link" to={`/product/${product.id}`}>{product.name}</Link>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{formatPrice(product.price)}</td>
                    <td><span className="badge badge-success">In Stock</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        <button
                          className="btn btn-primary btn-sm"
                          type="button"
                          onClick={() => {
                            shop.addToCart(product, 1);
                            shop.toggleWishlist(product);
                          }}
                        >
                          Move to Cart
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          type="button"
                          onClick={() => {
                            title.current?.focus();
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
            <div style={{ padding: '16px' }}>
              <Link className="text-link" to="/products">← Continue Shopping</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function CartPage({ shop, productList }) {
  const title = useRef(null);
  const tax = Math.round(shop.subtotal * 0.2);
  const total = shop.subtotal + tax;

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1 ref={title} tabIndex={-1}>Shopping Cart</h1>
          <p>Review your items before checkout.</p>
        </div>

        {shop.cartCount === 0 && <EmptyState message="Your cart is empty." />}
        {shop.cartCount > 0 && <CatalogFeedback request={productList} label="cart products" />}
        {productList.status === 'ready' && shop.unavailableCartItems > 0 && (
          <UnavailableItems
            list="cart"
            onRemove={() => {
              title.current?.focus();
              shop.removeUnavailableCartItems();
            }}
          />
        )}

        {shop.cartItems.length > 0 && (
          <div className="split-layout fade-in">
            <div className="card table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shop.cartItems.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <img
                            src={product.imageUrl}
                            width="56"
                            height="56"
                            alt=""
                            style={{ borderRadius: '10px', objectFit: 'cover' }}
                          />
                          <Link className="text-link" to={`/product/${product.id}`}>{product.name}</Link>
                        </div>
                      </td>
                      <td>{formatPrice(product.price)}</td>
                      <td>
                        <QuantityPicker
                          product={product}
                          quantity={shop.cart[product.id]}
                          onChange={(quantity) => shop.setQuantity(product, quantity)}
                        />
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>
                        {formatPrice(product.price * shop.cart[product.id])}
                      </td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => { title.current?.focus(); shop.setQuantity(product, 0); }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(shop.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>TVA (20%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
              </div>
              <div className="divider" />
              <div className="summary-total" style={{ marginBottom: '24px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary-light)' }}>{formatPrice(total)}</span>
              </div>
              {shop.unavailableCartItems === 0 && (
                <Link
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', justifyContent: 'center', marginBottom: '14px' }}
                  to="/checkout"
                >
                  Proceed to Checkout
                </Link>
              )}
              <div style={{ textAlign: 'center' }}>
                <Link className="text-link" to="/products">Continue Shopping</Link>
              </div>
            </div>
          </div>
        )}
      </div>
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
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1>Checkout</h1>
          <p>Complete your order.</p>
        </div>

        {shop.cartCount === 0 && <EmptyState message="Add a product to your cart before checkout." />}
        {shop.cartCount > 0 && <CatalogFeedback request={productList} label="checkout products" />}
        {productList.status === 'ready' && shop.unavailableCartItems > 0 && (
          <div className="card" style={{ padding: '28px' }}>
            <p style={{ color: 'var(--warning)', marginBottom: '16px' }}>
              Remove unavailable products from your cart to complete checkout.
            </p>
            <Link className="btn btn-secondary" to="/cart">Back to cart</Link>
          </div>
        )}

        {shop.cartItems.length > 0 && shop.unavailableCartItems === 0 && (
          <form className="split-layout fade-in" onSubmit={handleSubmit}>
            <div className="stack-lg">
              <div className="card stack-lg" style={{ padding: '28px' }}>
                <h2 style={{ fontSize: '1.25rem' }}>1. Shipping Information</h2>
                <div className="form-group">
                  <label className="form-label" htmlFor="ship-name">Full Name</label>
                  <input id="ship-name" className="input" name="fullName" type="text" defaultValue={auth.user?.name || ''} required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ship-phone">Phone Number</label>
                  <input id="ship-phone" className="input" name="phone" type="tel" required />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ship-address">Address</label>
                  <input id="ship-address" className="input" name="address" type="text" required />
                </div>
                <div className="two-col-inputs">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ship-city">City</label>
                    <input id="ship-city" className="input" name="city" type="text" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ship-postal">Postal Code</label>
                    <input id="ship-postal" className="input" name="postalCode" type="text" required />
                  </div>
                </div>
              </div>

              <div className="card stack-lg" style={{ padding: '28px' }}>
                <h2 style={{ fontSize: '1.25rem' }}>2. Payment Method</h2>
                <label className={paymentMethod === 'card' ? 'payment-option selected' : 'payment-option'}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                  />
                  <div>
                    <strong style={{ display: 'block' }}>Credit Card</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
                      Simulated card checkout (no real charge)
                    </span>
                  </div>
                </label>

                {paymentMethod === 'card' && (
                  <div className="stack-lg">
                    <div className="form-group">
                      <label className="form-label" htmlFor="card-num">Card Number</label>
                      <input id="card-num" className="input" name="cardNumber" type="text" placeholder="4242 •••• •••• 4242" required />
                    </div>
                    <div className="two-col-inputs">
                      <div className="form-group">
                        <label className="form-label" htmlFor="card-exp">MM/YY</label>
                        <input id="card-exp" className="input" name="cardExpiry" type="text" placeholder="12/28" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="card-cvc">CVC</label>
                        <input id="card-cvc" className="input" name="cardCvc" type="text" placeholder="123" required />
                      </div>
                    </div>
                  </div>
                )}

                <label className={paymentMethod === 'cod' ? 'payment-option selected' : 'payment-option'}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <div>
                    <strong style={{ display: 'block' }}>Cash on Delivery</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>Pay when you receive your order</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Order Summary</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {shop.cartItems.map((product) => (
                  <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '.92rem' }}>
                    <span>{product.name} × {shop.cart[product.id]}</span>
                    <strong>{formatPrice(product.price * shop.cart[product.id])}</strong>
                  </div>
                ))}
              </div>
              <div className="divider" />
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(shop.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>TVA (20%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>Free</span>
              </div>
              <div className="divider" />
              <div className="summary-total" style={{ marginBottom: '20px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary-light)' }}>{formatPrice(total)}</span>
              </div>

              {!auth.user && (
                <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', marginBottom: '16px' }}>
                  <Link className="text-link" to="/login">Sign in</Link> or <Link className="text-link" to="/register">register</Link> to confirm your order.
                </p>
              )}
              {error && (
                <p style={{ color: 'var(--error)', fontSize: '.9rem', marginBottom: '16px' }} role="alert">{error}</p>
              )}
              <button
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', marginBottom: '14px' }}
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Confirming Order...' : 'Confirm Order'}
              </button>
              <div style={{ textAlign: 'center' }}>
                <Link className="text-link" to="/cart">← Back to cart</Link>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
