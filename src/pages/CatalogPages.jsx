import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { CategoryGrid, ProductCard, ProductPrice, QuantityPicker, SaveButton } from '../components/CatalogUI.jsx';
import { departments, products } from '../data/sampleCatalog.js';
import { MAX_QUANTITY } from '../useShop.js';

const sortOptions = {
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

function readPrice(value, fallback) {
  if (!value) return fallback;
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return NaN;
  const cents = Math.round(Number(value) * 100);
  return Number.isSafeInteger(cents) ? cents : NaN;
}

export function CatalogPage({ shop }) {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const query = params.get('q') || '';
  const sort = params.get('sort') || '';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const minPrice = readPrice(min, 0);
  const maxPrice = readPrice(max, Infinity);
  const invalidPrice = Number.isNaN(minPrice) || Number.isNaN(maxPrice) || maxPrice < minPrice;
  const term = query.trim().toLowerCase();
  const matches = invalidPrice ? [] : products.filter((product) => (
    (!category || product.categoryId === category)
    && (!term || product.name.toLowerCase().includes(term))
    && product.price >= minPrice && product.price <= maxPrice
  ));
  if (Object.hasOwn(sortOptions, sort)) matches.sort(sortOptions[sort]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: ['q', 'min', 'max'].includes(key) });
  }

  return (
    <section className="route-page" aria-labelledby="catalog-title">
      <h1 id="catalog-title">Products</h1>
      <p className="page-description">Browse the sample catalog by category, name, or price.</p>
      <form className="catalog-filters route-panel" onSubmit={(event) => event.preventDefault()}>
        <label>Search products<input type="search" value={query} onChange={(event) => updateFilter('q', event.target.value)} /></label>
        <label>Category
          <select value={category} onChange={(event) => updateFilter('category', event.target.value)}>
            <option value="">All categories</option>
            {category && !departments.some(({ id }) => id === category) && <option value={category}>Unknown category</option>}
            {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Sort by
          <select value={Object.hasOwn(sortOptions, sort) ? sort : ''} onChange={(event) => updateFilter('sort', event.target.value)}>
            <option value="">Featured</option>
            <option value="price-low">Price, low to high</option>
            <option value="price-high">Price, high to low</option>
            <option value="name">Product name</option>
          </select>
        </label>
        <label>Min price ($)
          <input inputMode="decimal" value={min} aria-invalid={invalidPrice}
            aria-describedby={invalidPrice ? 'catalog-results' : undefined}
            onChange={(event) => updateFilter('min', event.target.value)} />
        </label>
        <label>Max price ($)
          <input inputMode="decimal" value={max} aria-invalid={invalidPrice}
            aria-describedby={invalidPrice ? 'catalog-results' : undefined}
            onChange={(event) => updateFilter('max', event.target.value)} />
        </label>
        <button className="button button-secondary" type="button" onClick={() => setParams({})}>Reset filters</button>
      </form>
      <p className="page-description" role="status" id="catalog-results">
        {invalidPrice ? 'Enter a valid price range. Maximum price must be at least the minimum.'
          : `${matches.length} ${matches.length === 1 ? 'product' : 'products'} found.`}
      </p>
      {matches.length ? (
        <ul className="product-grid">{matches.map((product) => <ProductCard key={product.id} product={product} shop={shop} />)}</ul>
      ) : !invalidPrice && <p className="route-panel empty-state">No products match your filters.</p>}
    </section>
  );
}

export function CategoriesPage() {
  return (
    <section className="route-page" aria-labelledby="departments-title">
      <h1 id="departments-title">Categories</h1>
      <p className="page-description">Choose a category to open its products.</p>
      <CategoryGrid />
    </section>
  );
}

export function ProductPage({ shop }) {
  const { id } = useParams();
  const product = products.find((item) => item.id === id);
  return product ? <ProductDetails key={id} product={product} shop={shop} /> : (
    <section className="route-page">
      <h1>Product unavailable</h1>
      <p className="page-description">This product could not be found in the sample catalog.</p>
      <Link className="button" to="/products">Browse products</Link>
    </section>
  );
}

function ProductDetails({ product, shop }) {
  const [quantity, setQuantity] = useState(1);
  const available = MAX_QUANTITY - (shop.cart[product.id] ?? 0);
  const selected = Math.min(quantity, Math.max(available, 1));

  return (
    <section className="route-page">
      <nav className="breadcrumbs" aria-label="Product breadcrumb">
        <Link to="/products">Products</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/products?category=${product.categoryId}`}>{product.category}</Link>
      </nav>
      <div className="product-detail">
        <img src={product.imageUrl} alt={product.name} width="640" height="640" />
        <div className="route-panel detail-copy">
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <ProductPrice product={product} />
          <p className="page-description">{product.description}</p>
          <p className="page-description">Sample catalog item</p>
          <QuantityPicker product={product} quantity={selected} onChange={setQuantity} max={available} />
          <div className="card-actions">
            <button type="button" className="button" aria-disabled={available === 0}
              onClick={() => { if (available > 0) shop.addToCart(product, selected); }}>
              {available > 0 ? 'Add to cart' : 'Cart limit reached'}
            </button>
            <SaveButton product={product} shop={shop} />
          </div>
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
      <Link className="button" to="/">Back to home</Link>
    </section>
  );
}
