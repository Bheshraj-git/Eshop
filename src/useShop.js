import { useEffect, useState } from 'react';
import { products } from './data/sampleCatalog.js';

export const MAX_QUANTITY = 99;
const storageKey = 'eshop.preview.v1';

function loadShop() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return {
      cart: Object.fromEntries(products.flatMap(({ id }) => {
        const quantity = saved?.cart?.[id];
        return Number.isInteger(quantity) && quantity > 0 ? [[id, Math.min(quantity, MAX_QUANTITY)]] : [];
      })),
      wishlist: products.filter(({ id }) => Array.isArray(saved?.wishlist) && saved.wishlist.includes(id))
        .map(({ id }) => id),
    };
  } catch {
    return { cart: {}, wishlist: [] };
  }
}

export default function useShop() {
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
    const currentQuantity = state.cart[product.id] ?? 0;
    const nextQuantity = Math.min(currentQuantity + quantity, MAX_QUANTITY);
    setState((current) => ({
      ...current,
      cart: { ...current.cart, [product.id]: Math.min((current.cart[product.id] ?? 0) + quantity, MAX_QUANTITY) },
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

  const cartItems = products.filter(({ id }) => state.cart[id]);
  return {
    ...state,
    cartItems,
    cartCount: cartItems.reduce((count, { id }) => count + state.cart[id], 0),
    subtotal: cartItems.reduce((total, { id, price }) => total + state.cart[id] * price, 0),
    notice,
    addToCart,
    setQuantity,
    toggleWishlist,
  };
}
