import { useEffect, useState } from 'react';

export const MAX_QUANTITY = 99;
const storageKey = 'eshop.preview.v1';
const legacyIdMap = {
  'studio-headphones': 'p1',
  'slim-smart-watch': 'p2',
  'gaming-keyboard': 'p3',
  'mesh-office-chair': 'p4',
};

function normalizeId(id) {
  return legacyIdMap[id] ?? id;
}

function loadShop() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return {
      cart: Object.fromEntries(Object.entries(saved?.cart ?? {}).flatMap(([id, quantity]) => (
        Number.isInteger(quantity) && quantity > 0 ? [[normalizeId(id), Math.min(quantity, MAX_QUANTITY)]] : []
      ))),
      wishlist: Array.isArray(saved?.wishlist)
        ? [...new Set(saved.wishlist.filter((id) => typeof id === 'string').map(normalizeId))]
        : [],
    };
  } catch {
    return { cart: {}, wishlist: [] };
  }
}

function quantityIn(cart, id) {
  return Object.hasOwn(cart, id) ? cart[id] : 0;
}

/**
 * Manages persistent guest cart and wishlist state in localStorage,
 * reconciling saved IDs against the active product catalog.
 */
export default function useShop(products) {
  const [state, setState] = useState(loadShop);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // The preview still works in memory if browser storage is unavailable.
    }
  }, [state]);

  function addToCart(product, quantity = 1) {
    const currentQuantity = quantityIn(state.cart, product.id);
    const nextQuantity = Math.min(currentQuantity + quantity, MAX_QUANTITY);
    setState((current) => ({
      ...current,
      cart: { ...current.cart, [product.id]: Math.min(quantityIn(current.cart, product.id) + quantity, MAX_QUANTITY) },
    }));
    setNotice(`${nextQuantity} × ${product.name} in your cart.`);
  }

  function setQuantity(product, quantity) {
    setState((current) => {
      const cart = { ...current.cart };
      if (quantity === 0) delete cart[product.id];
      else cart[product.id] = quantity;
      return { ...current, cart };
    });
    setNotice(quantity ? `${quantity} × ${product.name} in your cart.` : `${product.name} removed from your cart.`);
  }

  function toggleWishlist(product) {
    const isSaved = state.wishlist.includes(product.id);
    setState((current) => ({
      ...current,
      wishlist: isSaved ? current.wishlist.filter((id) => id !== product.id) : [...current.wishlist, product.id],
    }));
    setNotice(isSaved ? `${product.name} removed from your wishlist.` : `${product.name} saved to your wishlist.`);
  }

  const cartItems = products.filter(({ id }) => quantityIn(state.cart, id) > 0);
  const wishlistItems = products.filter(({ id }) => state.wishlist.includes(id));
  const availableIds = new Set(products.map(({ id }) => id));

  function removeUnavailableCartItems() {
    setState((current) => ({
      ...current,
      cart: Object.fromEntries(Object.entries(current.cart).filter(([id]) => availableIds.has(id))),
    }));
    setNotice('Unavailable items removed from your cart.');
  }

  function removeUnavailableWishlistItems() {
    setState((current) => ({
      ...current,
      wishlist: current.wishlist.filter((id) => availableIds.has(id)),
    }));
    setNotice('Unavailable items removed from your wishlist.');
  }

  function clearCart() {
    setState((current) => ({ ...current, cart: {} }));
    setNotice('Order placed. Your cart is now empty.');
  }

  return {
    ...state,
    cart: Object.assign(Object.create(null), state.cart),
    cartItems,
    wishlistItems,
    cartCount: Object.values(state.cart).reduce((count, quantity) => count + quantity, 0),
    unavailableCartItems: Object.keys(state.cart).length - cartItems.length,
    unavailableWishlistItems: state.wishlist.length - wishlistItems.length,
    subtotal: cartItems.reduce((total, { id, price }) => total + state.cart[id] * price, 0),
    notice,
    addToCart,
    setQuantity,
    toggleWishlist,
    removeUnavailableCartItems,
    removeUnavailableWishlistItems,
    clearCart,
  };
}
