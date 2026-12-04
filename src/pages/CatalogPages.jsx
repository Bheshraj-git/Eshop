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
import { MAX_QUANTITY } from '../useShop.js';

const sortOptions = new Set(['newest', 'price-low', 'price-high', 'rating', 'name']);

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
  const filtered = useCatalogRequest(filterPath, parseProducts, 180);
  const productRequest = filterPath ? filtered : productList;
  const matches = filterPath ? (filtered.data ?? []).map((product) => displayProduct(product, categoryNames)) : products;

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: ['q', 'min', 'max'].includes(key) });
  }

  return (
    <section className="route-page" aria-labelledby="catalog-title">
      <div className="catalog-head">
        <div>
          <h1 id="catalog-title">All Products</h1>
          <p className="page-description">Explore our wide range of premium items.</p>
        </div>
        <div className="catalog-toolbar">
          <label className="search-field">
            <span className="visually-hidden">Search by name</span>
            <input
              type="search"
              placeholder="Search by name..."
              maxLength={100}
              value={query}
              onChange={(event) => updateFilter('q', event.target.value)}
            />
          </label>
          <label>
            <span className="visually-hidden">Sort by</span>
            <select value={sort} onChange={(event) => updateFilter('sort', event.target.value)}>
              <option value="">Sort by: Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Product Name</option>
            </select>
          </label>
          <button
            type="button"
            className="button button-secondary"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            Filters
          </button>
        </div>
      </div>

      <div className={filtersOpen ? 'catalog-layout' : 'catalog-layout catalog-layout-full'}>
        {filtersOpen && (
          <aside className="route-panel catalog-sidebar" aria-label="Product filters">
            <h2>Filters</h2>
            <form className="catalog-filters" onSubmit={(event) => event.preventDefault()}>
              <label>
                Category
                <select value={category} onChange={(event) => updateFilter('category', event.target.value)}>
                  <option value="">All Categories</option>
                  {category && !departments.some(({ id }) => id === category) && <option value={category}>Unknown category</option>}
                  {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <div className="price-range">
                <span>Price range</span>
                <div className="price-inputs">
                  <label>
                    <span className="visually-hidden">Min price ($)</span>
                    <input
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
              <button className="button button-secondary" type="button" onClick={() => setParams({})}>Reset Filters</button>
            </form>
          </aside>
        )}

        <div>
          {categories.status === 'error' && <CatalogFeedback request={categories} label="categories" />}
          {invalidPrice ? (
            <p className="page-description" role="status" id="catalog-results">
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
                  <p className="page-description" role="status">
                    {matches.length} {matches.length === 1 ? 'product' : 'products'} found.
                  </p>
                  <ul className="product-grid">
                    {matches.map((product) => <ProductCard key={product.id} product={product} shop={shop} />)}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function CategoriesPage({ catalog }) {
  return (
    <section className="route-page" aria-labelledby="departments-title">
      <h1 id="departments-title">Categories</h1>
      <p className="page-description">Choose a category to open its products.</p>
      <CatalogFeedback request={catalog.categories} label="categories" empty={!catalog.departments.length && 'No categories yet.'} />
      {catalog.departments.length > 0 && <CategoryGrid departments={catalog.departments} />}
    </section>
  );
}

export function ProductPage({ shop, catalog }) {
  const { id } = useParams();
  const request = useCatalogRequest(`/api/products/${encodeURIComponent(id)}`, parseProduct);
  const missing = request.code === 404 || request.code === 400;
  const title = request.data?.name ?? (missing ? 'Product unavailable' : 'Product details');

  useEffect(() => {
    document.title = `${title} | E-Shop`;
  }, [title]);

  if (request.data) {
    return <ProductDetails key={id} product={displayProduct(request.data, catalog.categoryNames)} shop={shop} />;
  }

  return (
    <section className="route-page">
      <h1>{title}</h1>
      {missing ? (
        <>
          <p className="page-description">This product could not be found in the catalog.</p>
          <Link className="button button-gradient" to="/products">Browse products</Link>
        </>
      ) : <CatalogFeedback request={request} label="product details" />}
    </section>
  );
}

function ProductDetails({ product, shop }) {
  const [quantity, setQuantity] = useState(1);
  const available = MAX_QUANTITY - (shop.cart[product.id] ?? 0);
  const selected = Math.min(quantity, Math.max(available, 1));
  const discount = discountPercent(product);

  return (
    <section className="route-page">
      <nav className="breadcrumbs" aria-label="Product breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/products?category=${product.categoryId}`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-media detail-media">
          <img src={product.imageUrl} alt={product.name} width="640" height="640" />
          {discount > 0 && <span className="discount-pill">-{discount}% OFF</span>}
        </div>
        <div className="route-panel detail-copy">
          <p className="product-category uppercase">{product.category}</p>
          <h1>{product.name}</h1>
          <div className="detail-meta">
            <span className="product-rating">
              <span className="star-glyph" aria-hidden="true">★</span> {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
            <span className="stock-pill">In Stock ({product.stock})</span>
          </div>
          <div className="detail-price-row">
            <ProductPrice product={product} />
            <span className="tax-note">Tax included</span>
          </div>
          <p className="page-description">{product.description}</p>
          <div className="card-actions">
            <QuantityPicker product={product} quantity={selected} onChange={setQuantity} max={available} />
            <button
              type="button"
              className="button button-gradient"
              aria-disabled={available === 0}
              onClick={() => { if (available > 0) shop.addToCart(product, selected); }}
            >
              {available > 0 ? 'Add to Cart' : 'Cart limit reached'}
            </button>
            <SaveButton product={product} shop={shop} />
          </div>
          <ul className="detail-perks">
            <li>Free shipping worldwide on orders above $100</li>
            <li>30 days return or refund guarantee</li>
            <li>2 years full warranty coverage</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function MissingPage() {
  return (
    <section className="route-page">
      <h1>Page not found</h1>
      <p className="page-description">Check the address or return to the storefront.</p>
      <Link className="button button-gradient" to="/">Back to home</Link>
    </section>
  );
}
