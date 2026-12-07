import { useEffect, useReducer, useState } from 'react';

function hasText(record, keys) {
  return record && keys.every((key) => typeof record[key] === 'string' && record[key].length > 0);
}

function parseList(records, parseItem) {
  if (!Array.isArray(records)) throw new Error('Invalid catalog response.');
  return records.map(parseItem);
}

function parseCategory(category) {
  if (!hasText(category, ['id', 'name', 'description'])) throw new Error('Invalid category.');
  return category;
}

export function parseProduct(product) {
  if (!hasText(product, ['id', 'name', 'description', 'categoryId', 'image'])
    || !Number.isSafeInteger(product.price) || product.price < 0
    || (product.previousPrice !== null && (!Number.isSafeInteger(product.previousPrice)
      || product.previousPrice <= product.price))) {
    throw new Error('Invalid product.');
  }
  return product;
}

export const parseCategories = (records) => parseList(records, parseCategory);
export const parseProducts = (records) => parseList(records, parseProduct);

export function displayProduct(product, categoryNames) {
  const isRemoteImage = /^https?:\/\//i.test(product.image);
  return {
    ...product,
    rating: typeof product.rating === 'number' ? product.rating : 4.5,
    reviewCount: Number.isSafeInteger(product.reviewCount) ? product.reviewCount : 0,
    stock: Number.isSafeInteger(product.stock) ? product.stock : 25,
    category: categoryNames.get(product.categoryId) ?? 'Category unavailable',
    imageUrl: isRemoteImage
      ? product.image
      : `${import.meta.env.BASE_URL}images/${encodeURIComponent(product.image)}`,
  };
}

export function useCatalogRequest(path, parse, delay = 0, fallback = null) {
  const [result, setResult] = useState(null);
  const [attempt, retry] = useReducer((value) => value + 1, 0);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const { signal } = controller;
      let outcome;
      try {
        const response = await fetch(path, { signal, headers: { Accept: 'application/json' } });
        if (response.ok) {
          outcome = { status: 'ready', data: parse(await response.json()) };
        } else if (fallback && response.status >= 500) {
          const data = typeof fallback === 'function' ? fallback() : fallback;
          outcome = data ? { status: 'ready', data, isLocalFallback: true } : { status: 'error', code: response.status };
        } else {
          outcome = { status: 'error', code: response.status };
        }
      } catch {
        if (fallback) {
          const data = typeof fallback === 'function' ? fallback() : fallback;
          outcome = data ? { status: 'ready', data, isLocalFallback: true } : { status: 'error' };
        } else {
          outcome = { status: 'error' };
        }
      }
      if (!signal.aborted) setResult({ ...outcome, path, attempt });
    }, delay);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [path, parse, delay, attempt]);

  if (result?.path === path && result.attempt === attempt) return { ...result, retry };
  return { status: 'loading', retry };
}
