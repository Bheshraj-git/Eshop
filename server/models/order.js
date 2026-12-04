import mongoose from 'mongoose';

const schemaOptions = { bufferCommands: false, versionKey: false, timestamps: true };
const cents = { type: Number, required: true, min: 0, validate: Number.isSafeInteger };

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true, maxlength: 64 },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  image: { type: String, required: true, maxlength: 180 },
  price: cents,
  quantity: { type: Number, required: true, min: 1, max: 99, validate: Number.isSafeInteger },
  lineTotal: cents,
}, { _id: false });

const shippingSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  address: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 80 },
  postalCode: { type: String, required: true, trim: true, maxlength: 30 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [orderItemSchema], required: true, validate: (list) => Array.isArray(list) && list.length > 0 },
  shipping: { type: shippingSchema, required: true },
  paymentMethod: { type: String, enum: ['card', 'cod'], required: true },
  subtotal: cents,
  tax: cents,
  shippingCost: cents,
  total: cents,
  status: {
    type: String,
    enum: ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Confirmed',
  },
}, schemaOptions);

export const Order = mongoose.model('Order', orderSchema);
