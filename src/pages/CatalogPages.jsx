import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { readPrice } from '../../shared/price.js';
import {
  CatalogFeedback,
  CategoryGrid,
  discountPercent,
  ProductCard,
  ProductPrice,
  QuantityPicker,
  SaveButton,
} from '../components/CatalogUI.jsx';
import { displayProduct, parseProduct, parseProducts, useCatalogRequest } from '../data/catalogApi.js';
import { sampleProducts as localProducts } from '../../shared/catalog.js';
import { MAX_QUANTITY } from '../useShop.js';

const sortOptions = new Set(['newest', 'price-low', 'price-high', 'rating', 'name']);

function filterLocalProducts({ category, q, minPrice, maxPrice, sort }) {
  let list = [...localProducts];
  if (category) list = list.filter((item) => item.categoryId === category);
  const term = q.trim().toLowerCase();
  if (term) list = list.filter((item) => item.name.toLowerCase().includes(term));
  if (minPrice > 0) list = list.filter((item) => item.price >= minPrice);
  if (Number.isFinite(maxPrice)) list = list.filter((item) => item.price <= maxPrice);
  if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

export function CatalogPage({ shop, catalog }) {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const { categories, departments, productList, products, categoryNames } = catalog;
  const category = params.get('category') || '';
  const query = params.get('q') || '';
  const sortParam = params.get('sort');
  const sort = sortOptions.has(sortParam) ? sortParam : '';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const minPrice = readPrice(min, 0);
  const maxPrice = readPrice(max, Infinity);
  const invalidPrice = Number.isNaN(minPrice) || Number.isNaN(maxPrice) || maxPrice < minPrice;
  const filters = new URLSearchParams();
  for (const [key, value] of Object.entries({ category, q: query.trim(), sort, min, max })) {
    if (value) filters.set(key, value);
  }
  const filterPath = !invalidPrice && filters.size ? `/api/products?${filters}` : null;
  const filtered = useCatalogRequest(
    filterPath,
    parseProducts,
    180,
    () => filterLocalProducts({ category, q: query, minPrice, maxPrice, sort }),
  );
  const productRequest = filterPath ? filtered : productList;
  const matches = filterPath ? (filtered.data ?? []).map((product) => displayProduct(product, categoryNames)) : products;

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: ['q', 'min', 'max'].includes(key) });
  }

  return (
    <section className="section" aria-labelledby="catalog-title">
      <div className="container">
        <div className="page-header">
          <h1 id="catalog-title">All Products</h1>
          <p>Explore our wide range of premium items.</p>
        </div>

        <div className="catalog-toolbar">
          <label className="search-box">
            <span className="visually-hidden">Search by name</span>
            <input
              className="input"
              type="search"
              placeholder="Search by name..."
              maxLength={100}
              value={query}
              onChange={(event) => updateFilter('q', event.target.value)}
            />
          </label>
          <label className="sort-box">
            <span className="visually-hidden">Sort by</span>
            <select className="select" value={sort} onChange={(event) => updateFilter('sort', event.target.value)}>
              <option value="">Sort by: Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Product Name</option>
            </select>
          </label>
          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            Filters
          </button>
        </div>

        <div className="catalog-body">
          {filtersOpen && (
            <aside className="filter-panel" aria-label="Product filters">
              <h2 className="filter-title">Filters</h2>
              <form onSubmit={(event) => event.preventDefault()}>
                <div className="filter-group">
                  <label className="filter-group-label" htmlFor="filter-category" style={{ display: 'block' }}>
                    Category
                  </label>
                  <select
                    id="filter-category"
                    className="select"
                    value={category}
                    onChange={(event) => updateFilter('category', event.target.value)}
                  >
                    <option value="">All Categories</option>
                    {category && !departments.some(({ id }) => id === category) && (
                      <option value={category}>Unknown category</option>
                    )}
                    {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </div>

                <div className="filter-group">
                  <span className="filter-group-label" style={{ display: 'block' }}>Price Range</span>
                  <div className="two-col-inputs">
                    <label>
                      <span className="visually-hidden">Min price ($)</span>
                      <input
                        className="input"
                        placeholder="Min"
                        inputMode="decimal"
                        value={min}
                        aria-invalid={invalidPrice}
                        aria-describedby={invalidPrice ? 'catalog-results' : undefined}
                        onChange={(event) => updateFilter('min', event.target.value)}
                      />
                    </label>
                    <label>
                      <span className="visually-hidden">Max price ($)</span>
                      <input
                        className="input"
                        placeholder="Max"
                        inputMode="decimal"
                        value={max}
                        aria-invalid={invalidPrice}
                        aria-describedby={invalidPrice ? 'catalog-results' : undefined}
                        onChange={(event) => updateFilter('max', event.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <button
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  type="button"
                  onClick={() => setParams({})}
                >
                  Reset Filters
                </button>
              </form>
            </aside>
          )}

          <div className="catalog-results">
            {categories.status === 'error' && <CatalogFeedback request={categories} label="categories" />}
            {invalidPrice ? (
              <p style={{ color: 'var(--error)' }} role="status" id="catalog-results">
                Enter a valid price range. Maximum price must be at least the minimum.
              </p>
            ) : (
              <>
                <CatalogFeedback
                  request={productRequest}
                  label="products"
                  empty={!matches.length && (filterPath ? 'No products match your filters.' : 'No products yet.')}
                />
                {matches.length > 0 && (
                  <>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '.9rem' }} role="status">
                      {matches.length} {matches.length === 1 ? 'product' : 'products'} found.
                    </p>
                    <div className="grid-4">
                      {matches.map((product) => <ProductCard key={product.id} product={product} shop={shop} />)}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoriesPage({ catalog }) {
  return (
    <section className="section" aria-labelledby="departments-title">
      <div className="container">
        <div className="page-header">
          <h1 id="departments-title">Categories</h1>
          <p>Choose a category to open its products.</p>
        </div>
        <CatalogFeedback request={catalog.categories} label="categories" empty={!catalog.departments.length && 'No categories yet.'} />
        {catalog.departments.length > 0 && <CategoryGrid departments={catalog.departments} />}
      </div>
    </section>
  );
}

export function ProductPage({ shop, catalog }) {
  const { id } = useParams();
  const request = useCatalogRequest(
    `/api/products/${encodeURIComponent(id)}`,
    parseProduct,
    0,
    () => localProducts.find((item) => item.id === id) || null,
  );
  const missing = request.code === 404 || request.code === 400;
  const title = request.data?.name ?? (missing ? 'Product unavailable' : 'Product details');

  useEffect(() => {
    document.title = `${title} | E-Shop`;
  }, [title]);

  if (request.data) {
    const current = displayProduct(request.data, catalog.categoryNames);
    const similar = catalog.products.filter((item) => item.id !== current.id);
    return <ProductDetails key={id} product={current} similar={similar} shop={shop} />;
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1>{title}</h1>
        </div>
        {missing ? (
          <div className="card" style={{ padding: '32px' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
              This product could not be found in the catalog.
            </p>
            <Link className="btn btn-primary" to="/products">Browse products</Link>
          </div>
        ) : <CatalogFeedback request={request} label="product details" />}
      </div>
    </section>
  );
}

function ProductDetails({ product, similar = [], shop }) {
  const [quantity, setQuantity] = useState(1);
  const available = MAX_QUANTITY - (shop.cart[product.id] ?? 0);
  const selected = Math.min(quantity, Math.max(available, 1));
  const discount = discountPercent(product);

  return (
    <section className="section">
      <div className="container">
        <nav aria-label="Product breadcrumb" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', color: 'var(--text-muted)', marginBottom: '24px', fontSize: '.9rem' }}>
          <Link className="text-link" to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link className="text-link" to={`/products?category=${product.categoryId}`}>{product.category}</Link>
          <span aria-hidden="true">/</span>
          <span>{product.name}</span>
        </nav>

        <div className="detail-grid fade-in">
          <div className="detail-img-card">
            <img src={product.imageUrl} alt={product.name} width="640" height="640" />
            {discount > 0 && <span className="badge-sale">-{discount}% OFF</span>}
          </div>

          <div className="card" style={{ padding: '32px' }}>
            <span className="badge badge-primary" style={{ marginBottom: '12px', textTransform: 'uppercase' }}>
              {product.category}
            </span>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: '14px' }}>{product.name}</h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '.92rem' }}>
                <span className="stars" aria-hidden="true">★</span>
                <strong style={{ color: 'var(--text)' }}>{product.rating.toFixed(1)}</strong> ({product.reviewCount} reviews)
              </span>
              <span className="badge badge-success">In Stock ({product.stock})</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '20px' }}>
              <ProductPrice product={product} />
              <span style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>Tax included</span>
            </div>

            <p style={{ color: 'var(--text-muted)', marginBottom: '28px', lineHeight: 1.7 }}>{product.description}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
              <QuantityPicker product={product} quantity={selected} onChange={setQuantity} max={available} />
              <button
                type="button"
                className="btn btn-primary btn-lg"
                aria-disabled={available === 0}
                onClick={() => { if (available > 0) shop.addToCart(product, selected); }}
              >
                {available > 0 ? 'Add to Cart' : 'Cart limit reached'}
              </button>
              <SaveButton product={product} shop={shop} />
            </div>

            <div className="divider" />

            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-muted)', fontSize: '.9rem' }}>
              <li>✓ Free shipping worldwide on orders above $100</li>
              <li>✓ 30 days return or refund guarantee</li>
              <li>✓ 2 years full warranty coverage</li>
            </ul>
          </div>
        </div>

        {similar.length > 0 && (
          <div style={{ marginTop: '64px', borderTop: '1px solid var(--glass-border)', paddingTop: '48px' }}>
            <h2 className="section-title">Similar Products</h2>
            <div className="grid-4" style={{ marginTop: '28px' }}>
              {similar.map((item) => <ProductCard key={item.id} product={item} shop={shop} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function MissingPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="card" style={{ padding: '48px', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2rem', marginBottom: '12px' }}>Page not found</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Check the address or return to the storefront.
          </p>
          <Link className="btn btn-primary" to="/">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
