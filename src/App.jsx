import React from 'react';
import { Route, Routes } from 'react-router';
import StorefrontLayout from './components/StorefrontLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import { CatalogPage, CategoriesPage, MissingPage, ProductPage } from './pages/CatalogPages.jsx';
import { CartPage, CheckoutPage, WishlistPage } from './pages/ShoppingPages.jsx';
import PreviewForm from './pages/PreviewForms.jsx';
import { displayProduct, parseCategories, parseProducts, useCatalogRequest } from './data/catalogApi.js';
import useShop from './useShop.js';

export default function App() {
  const categories = useCatalogRequest('/api/categories', parseCategories);
  const productList = useCatalogRequest('/api/products', parseProducts);
  const departments = categories.data ?? [];
  const categoryNames = new Map(departments.map(({ id, name }) => [id, name]));
  const products = (productList.data ?? []).map((product) => displayProduct(product, categoryNames));
  const catalog = { categories, productList, departments, categoryNames, products };
  const shop = useShop(products);

  return (
    <StorefrontLayout shop={shop}>
      <Routes>
        <Route path="/" element={<HomePage shop={shop} catalog={catalog} />} />
        <Route path="/products" element={<CatalogPage shop={shop} catalog={catalog} />} />
        <Route path="/categories" element={<CategoriesPage catalog={catalog} />} />
        <Route path="/product/:id" element={<ProductPage shop={shop} catalog={catalog} />} />
        <Route path="/cart" element={<CartPage shop={shop} productList={productList} />} />
        <Route path="/wishlist" element={<WishlistPage shop={shop} productList={productList} />} />
        <Route path="/checkout" element={<CheckoutPage shop={shop} productList={productList} />} />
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
