import React from 'react';
import { Route, Routes } from 'react-router';
import StorefrontLayout from './components/StorefrontLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import { CatalogPage, CategoriesPage, MissingPage, ProductPage } from './pages/CatalogPages.jsx';
import { CartPage, CheckoutPage, WishlistPage } from './pages/ShoppingPages.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import PreviewForm, { ContactPage } from './pages/PreviewForms.jsx';
import { InvoicePage, ProfilePage } from './pages/ProfilePage.jsx';
import AdminPage from './pages/AdminPages.jsx';
import { displayProduct, parseCategories, parseProducts, useCatalogRequest } from './data/catalogApi.js';
import { departments as localDepartments, sampleProducts as localProducts } from '../shared/catalog.js';
import useAuth from './useAuth.js';
import useShop from './useShop.js';

export default function App() {
  const categories = useCatalogRequest('/api/categories', parseCategories, 0, localDepartments);
  const productList = useCatalogRequest('/api/products', parseProducts, 0, localProducts);
  const departments = categories.data ?? [];
  const categoryNames = new Map(departments.map(({ id, name }) => [id, name]));
  const products = (productList.data ?? []).map((product) => displayProduct(product, categoryNames));
  const catalog = { categories, productList, departments, categoryNames, products };
  const shop = useShop(products);
  const auth = useAuth();

  return (
    <StorefrontLayout shop={shop} auth={auth}>
      <Routes>
        <Route path="/" element={<HomePage shop={shop} catalog={catalog} />} />
        <Route path="/products" element={<CatalogPage shop={shop} catalog={catalog} />} />
        <Route path="/categories" element={<CategoriesPage catalog={catalog} />} />
        <Route path="/product/:id" element={<ProductPage shop={shop} catalog={catalog} />} />
        <Route path="/cart" element={<CartPage shop={shop} productList={productList} />} />
        <Route path="/wishlist" element={<WishlistPage shop={shop} productList={productList} />} />
        <Route path="/checkout" element={<CheckoutPage shop={shop} productList={productList} auth={auth} />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage auth={auth} />} />
        <Route path="/register" element={<RegisterPage auth={auth} />} />
        <Route path="/forgot-password" element={<PreviewForm key="recovery" kind="recovery" />} />
        <Route path="/reset-password" element={<PreviewForm key="reset" kind="reset" />} />
        <Route path="/profile" element={<ProfilePage auth={auth} />} />
        <Route path="/invoice/:id" element={<InvoicePage auth={auth} />} />
        <Route path="/admin" element={<AdminPage auth={auth} catalog={catalog} />} />
        <Route path="/admin/:section" element={<AdminPage auth={auth} catalog={catalog} />} />
        <Route path="*" element={<MissingPage />} />
      </Routes>
    </StorefrontLayout>
  );
}
