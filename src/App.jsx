import React from 'react';
import { Route, Routes } from 'react-router';
import StorefrontLayout from './components/StorefrontLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import { CatalogPage, CategoriesPage, MissingPage, ProductPage } from './pages/CatalogPages.jsx';
import { CartPage, CheckoutPage, WishlistPage } from './pages/ShoppingPages.jsx';
import PreviewForm from './pages/PreviewForms.jsx';
import useShop from './useShop.js';

export default function App() {
  const shop = useShop();

  return (
    <StorefrontLayout shop={shop}>
      <Routes>
        <Route path="/" element={<HomePage shop={shop} />} />
        <Route path="/products" element={<CatalogPage shop={shop} />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/product/:id" element={<ProductPage shop={shop} />} />
        <Route path="/cart" element={<CartPage shop={shop} />} />
        <Route path="/wishlist" element={<WishlistPage shop={shop} />} />
        <Route path="/checkout" element={<CheckoutPage shop={shop} />} />
        <Route path="/contact" element={<PreviewForm key="contact" kind="contact" />} />
        <Route path="/login" element={<PreviewForm key="login" kind="login" />} />
        <Route path="/register" element={<PreviewForm key="register" kind="register" />} />
        <Route path="/forgot-password" element={<PreviewForm key="recovery" kind="recovery" />} />
        <Route path="/reset-password" element={<PreviewForm key="reset" kind="reset" />} />
        <Route path="*" element={<MissingPage />} />
      </Routes>
    </StorefrontLayout>
  );
}
