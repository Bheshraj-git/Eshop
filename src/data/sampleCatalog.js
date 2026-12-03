import { departments, sampleProducts } from '../../shared/catalog.js';

export { departments };

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(cents) {
  return currency.format(cents / 100);
}

export const products = sampleProducts.map((product) => ({
  ...product,
  category: departments.find((department) => department.id === product.categoryId).name,
  imageUrl: `${import.meta.env.BASE_URL}images/${product.image}`,
}));
