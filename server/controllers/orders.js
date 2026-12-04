import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import HttpError from '../httpError.js';
import { isCatalogId, Product } from '../models/catalog.js';
import { Order } from '../models/order.js';

const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;

async function runDb(operation) {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, 'Order service temporarily unavailable.');
  }
  try {
    return await operation();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (mongoose.connection.readyState !== 1 || error instanceof MongoNetworkError
      || error instanceof MongoOperationTimeoutError || error instanceof MongoServerSelectionError) {
      throw new HttpError(503, 'Order service temporarily unavailable.');
    }
    throw error;
  }
}

export function toOrder(order) {
  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    userId: String(order.userId),
    items: order.items,
    shipping: order.shipping,
    paymentMethod: order.paymentMethod,
    subtotal: order.subtotal,
    tax: order.tax,
    shippingCost: order.shippingCost,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
  };
}

function readShipping(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'Shipping information is required.');
  }
  const fields = {
    fullName: typeof raw.fullName === 'string' ? raw.fullName.trim() : '',
    phone: typeof raw.phone === 'string' ? raw.phone.trim() : '',
    address: typeof raw.address === 'string' ? raw.address.trim() : '',
    city: typeof raw.city === 'string' ? raw.city.trim() : '',
    postalCode: typeof raw.postalCode === 'string' ? raw.postalCode.trim() : '',
  };
  if (Object.values(fields).some((value) => !value)) {
    throw new HttpError(400, 'Complete all required shipping fields.');
  }
  return fields;
}

export async function createOrder(request, response) {
  if (!request.is('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }

  const rawItems = request.body?.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw new HttpError(400, 'Select at least one product to order.');
  }

  const requested = new Map();
  for (const entry of rawItems) {
    const productId = typeof entry?.productId === 'string' ? entry.productId.trim() : '';
    const quantity = entry?.quantity;
    if (!productId || !isCatalogId(productId) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new HttpError(400, 'Invalid order item or quantity.');
    }
    requested.set(productId, Math.min(99, (requested.get(productId) ?? 0) + quantity));
  }

  const shipping = readShipping(request.body?.shipping);
  const paymentMethod = request.body?.paymentMethod;
  if (paymentMethod !== 'card' && paymentMethod !== 'cod') {
    throw new HttpError(400, 'Select a valid payment method.');
  }

  const ids = [...requested.keys()];
  const products = await runDb(() => Product.find({ _id: { $in: ids } }).lean().setOptions({ timeoutMS: 2000 }));
  const productMap = new Map(products.map((p) => [p._id, p]));

  const items = [];
  let subtotal = 0;
  for (const [productId, quantity] of requested.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      throw new HttpError(400, `Product "${productId}" is no longer available.`);
    }
    const lineTotal = product.price * quantity;
    subtotal += lineTotal;
    items.push({
      productId: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity,
      lineTotal,
    });
  }

  const tax = Math.round(subtotal * 0.2);
  const shippingCost = 0;
  const total = subtotal + tax + shippingCost;
  const orderNumber = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;

  const order = await runDb(() => Order.create({
    orderNumber,
    userId: request.user.id,
    items,
    shipping,
    paymentMethod,
    subtotal,
    tax,
    shippingCost,
    total,
    status: 'Confirmed',
  }));

  response.status(201).json({ order: toOrder(order) });
}

export async function listMyOrders(request, response) {
  const orders = await runDb(() => Order.find({ userId: request.user.id })
    .sort({ createdAt: -1 })
    .lean()
    .setOptions({ timeoutMS: 2000 }));
  response.json({ orders: orders.map(toOrder) });
}

export async function getOrder(request, response) {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Invalid order ID.');
  }

  const order = await runDb(() => Order.findById(id).lean().setOptions({ timeoutMS: 2000 }));
  if (!order) {
    throw new HttpError(404, 'Order not found.');
  }
  if (String(order.userId) !== request.user.id && request.user.role !== 'admin') {
    throw new HttpError(403, 'You do not have access to this order.');
  }

  response.json({ order: toOrder(order) });
}
