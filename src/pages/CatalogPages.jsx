import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { readPrice } from '../../shared/price.js';
import { CatalogFeedback, CategoryGrid, ProductCard, ProductPrice, QuantityPicker, SaveButton } from '../components/CatalogUI.jsx';
import { displayProduct, parseProduct, parseProducts, useCatalogRequest } from '../data/catalogApi.js';
import { MAX_QUANTITY } from '../useShop.js';

const sortOptions = new Set(['price-low', 'price-high', 'name']);

export function CatalogPage({ shop, catalog }) {
  const [params, setParams] = useSearchParams();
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
      <h1 id="catalog-title">Products</h1>
      <p className="page-description">Browse products by category, name, or price.</p>
      <form className="catalog-filters route-panel" onSubmit={(event) => event.preventDefault()}>
        <label>Search products<input type="search" maxLength={100} value={query} onChange={(event) => updateFilter('q', event.target.value)} /></label>
        <label>Category
          <select value={category} onChange={(event) => updateFilter('category', event.target.value)}>
            <option value="">All categories</option>
            {category && !departments.some(({ id }) => id === category) && <option value={category}>Unknown category</option>}
            {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Sort by
          <select value={sort} onChange={(event) => updateFilter('sort', event.target.value)}>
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
      {categories.status === 'error' && <CatalogFeedback request={categories} label="categories" />}
      {invalidPrice ? (
        <p className="page-description" role="status" id="catalog-results">
          Enter a valid price range. Maximum price must be at least the minimum.
        </p>
      ) : (
        <>
          <CatalogFeedback request={productRequest} label="products"
            empty={!matches.length && (filterPath ? 'No products match your filters.' : 'No products yet.')} />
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
    document.title = `${title} | Eshop`;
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
          <Link className="button" to="/products">Browse products</Link>
        </>
      ) : <CatalogFeedback request={request} label="product details" />}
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
