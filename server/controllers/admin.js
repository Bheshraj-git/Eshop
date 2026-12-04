import mongoose from 'mongoose';
import HttpError from '../httpError.js';
import { User } from '../models/auth.js';
import { Category, isCatalogId, Product } from '../models/catalog.js';
import { Order } from '../models/order.js';
import { toOrder } from './orders.js';

const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;
const ORDER_STATUSES = new Set(['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);

async function runDb(operation) {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, 'Admin service temporarily unavailable.');
  }
  try {
    return await operation();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (mongoose.connection.readyState !== 1 || error instanceof MongoNetworkError
      || error instanceof MongoOperationTimeoutError || error instanceof MongoServerSelectionError) {
      throw new HttpError(503, 'Admin service temporarily unavailable.');
    }
    throw error;
  }
}

export async function getAdminOverview(_request, response) {
  const [productCount, categoryCount, userCount, orders] = await runDb(() => Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(10).lean().setOptions({ timeoutMS: 2000 }),
  ]));

  const revenueAgg = await runDb(() => Order.aggregate([
    { $match: { status: { $ne: 'Cancelled' } } },
    { $group: { _id: null, totalRevenue: { $sum: '$total' }, orderCount: { $sum: 1 } } },
  ]));

  const summary = revenueAgg[0] ?? { totalRevenue: 0, orderCount: 0 };
  response.json({
    metrics: {
      totalRevenue: summary.totalRevenue,
      orderCount: summary.orderCount,
      productCount,
      categoryCount,
      userCount,
    },
    recentOrders: orders.map(toOrder),
  });
}

export async function listAdminOrders(_request, response) {
  const orders = await runDb(() => Order.find().sort({ createdAt: -1 }).lean().setOptions({ timeoutMS: 2000 }));
  response.json({ orders: orders.map(toOrder) });
}

export async function updateAdminOrderStatus(request, response) {
  if (!request.is('application/json')) throw new HttpError(415, 'Content-Type must be application/json.');
  const { id } = request.params;
  const status = request.body?.status;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid order ID.');
  if (!ORDER_STATUSES.has(status)) throw new HttpError(400, 'Invalid order status.');

  const order = await runDb(() => Order.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true },
  ).lean().setOptions({ timeoutMS: 2000 }));
  if (!order) throw new HttpError(404, 'Order not found.');
  response.json({ order: toOrder(order) });
}

export async function listAdminUsers(_request, response) {
  const users = await runDb(() => User.find()
    .select('_id name email role createdAt')
    .sort({ createdAt: -1 })
    .lean()
    .setOptions({ timeoutMS: 2000 }));
  response.json({
    users: users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role === 'admin' ? 'admin' : 'customer',
      createdAt: u.createdAt,
    })),
  });
}

export async function createAdminProduct(request, response) {
  if (!request.is('application/json')) throw new HttpError(415, 'Content-Type must be application/json.');
  const body = request.body ?? {};
  const id = typeof body.id === 'string' ? body.id.trim().toLowerCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
  const image = typeof body.image === 'string' ? body.image.trim() : 'studio-headphones.jpg';
  const price = Number(body.price);
  const previousPrice = body.previousPrice == null || body.previousPrice === '' ? undefined : Number(body.previousPrice);
  const stock = body.stock == null ? 25 : Number(body.stock);

  if (!isCatalogId(id)) throw new HttpError(400, 'Invalid product ID (use lowercase letters, numbers, hyphens).');
  if (!name || !description || !isCatalogId(categoryId)) throw new HttpError(400, 'Complete all product fields.');
  if (!Number.isSafeInteger(price) || price < 0) throw new HttpError(400, 'Price must be an integer in cents.');
  if (previousPrice !== undefined && (!Number.isSafeInteger(previousPrice) || previousPrice <= price)) {
    throw new HttpError(400, 'Previous price must exceed current price.');
  }

  const created = await runDb(() => Product.create({
    _id: id,
    name,
    description,
    categoryId,
    price,
    previousPrice,
    image,
    stock: Number.isSafeInteger(stock) && stock >= 0 ? stock : 25,
  }));
  response.status(201).json({ product: { id: created._id, name: created.name } });
}

export async function deleteAdminProduct(request, response) {
  const { id } = request.params;
  if (!isCatalogId(id)) throw new HttpError(400, 'Invalid product ID.');
  const deleted = await runDb(() => Product.findByIdAndDelete(id).lean());
  if (!deleted) throw new HttpError(404, 'Product not found.');
  response.json({ ok: true });
}
