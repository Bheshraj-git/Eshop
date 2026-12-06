import mongoose from 'mongoose';
import { readPrice } from '../../shared/price.js';
import HttpError from '../httpError.js';
import { Category, isCatalogId, Product } from '../models/catalog.js';

const queryKeys = new Set(['q', 'category', 'min', 'max', 'sort']);
const featured = { position: 1, _id: 1 };
const sortOptions = {
  featured,
  newest: featured,
  'price-low': { price: 1, _id: 1 },
  'price-high': { price: -1, _id: 1 },
  rating: { rating: -1, _id: 1 },
  name: { name: 1, _id: 1 },
};
const legacyProductIds = {
  'studio-headphones': 'p1',
  'slim-smart-watch': 'p2',
  'gaming-keyboard': 'p3',
  'mesh-office-chair': 'p4',
};
const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;

async function readCatalog(query) {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, 'Catalog temporarily unavailable.');
  }

  try {
    return await query.lean().setOptions({ timeoutMS: 2000 });
  } catch (error) {
    if (mongoose.connection.readyState !== 1 || error instanceof MongoNetworkError
      || error instanceof MongoOperationTimeoutError || error instanceof MongoServerSelectionError) {
      throw new HttpError(503, 'Catalog temporarily unavailable.');
    }
    throw error;
  }
}

function toProduct({ _id, name, description, categoryId, price, previousPrice, image, rating, reviewCount, stock }) {
  return {
    id: _id,
    name,
    description,
    categoryId,
    price,
    previousPrice: previousPrice ?? null,
    image,
    rating: typeof rating === 'number' ? rating : 4.5,
    reviewCount: Number.isSafeInteger(reviewCount) ? reviewCount : 0,
    stock: Number.isSafeInteger(stock) ? stock : 25,
  };
}

export async function listCategories(_request, response) {
  const categories = await readCatalog(Category.find().sort(featured));
  response.json(categories.map(({ _id, name, description, image }) => ({
    id: _id,
    name,
    description,
    image: image ?? null,
  })));
}

export async function listProducts(request, response) {
  const query = request.query;
  for (const [key, value] of Object.entries(query)) {
    if (!queryKeys.has(key) || typeof value !== 'string' || value.length > 100) {
      throw new HttpError(400, 'Invalid catalog filters.');
    }
  }

  const { q = '', category = '', min = '', max = '', sort = '' } = query;
  const sortBy = sort || 'featured';
  const minimum = readPrice(min, 0);
  const maximum = readPrice(max, null);
  if (category && !isCatalogId(category)) throw new HttpError(400, 'Invalid category ID.');
  if (!Object.hasOwn(sortOptions, sortBy)) throw new HttpError(400, 'Invalid catalog sort.');
  if (Number.isNaN(minimum) || Number.isNaN(maximum) || (maximum !== null && maximum < minimum)) {
    throw new HttpError(400, 'Enter a valid price range.');
  }

  const filters = {};
  const term = q.trim();
  if (term) filters.name = new RegExp(term.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&'), 'i');
  if (category) filters.categoryId = category;
  if (minimum > 0 || maximum !== null) {
    filters.price = { $gte: minimum };
    if (maximum !== null) filters.price.$lte = maximum;
  }

  const selection = Product.find(filters).sort(sortOptions[sortBy]);
  if (sortBy === 'name') selection.collation({ locale: 'en', strength: 2 });
  const products = await readCatalog(selection);
  response.json(products.map(toProduct));
}

export async function getProduct(request, response) {
  const rawId = request.params.id;
  const id = legacyProductIds[rawId] ?? rawId;
  if (!isCatalogId(id)) throw new HttpError(400, 'Invalid product ID.');

  const product = await readCatalog(Product.findById(id));
  if (!product) throw new HttpError(404, 'Product not found.');
  response.json(toProduct(product));
}
