import mongoose from 'mongoose';

const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxIdLength = 64;
const catalogId = { type: String, required: true, maxlength: maxIdLength, match: idPattern };
const position = { type: Number, default: 0, min: 0, validate: Number.isSafeInteger };
const schemaOptions = { bufferCommands: false, versionKey: false };
const imagePattern = /^(?:https?:\/\/[^\s"'<>]+|[a-z0-9][a-z0-9._-]*\.(?:avif|jpe?g|png|webp))$/i;

export function isCatalogId(value) {
  return value.length <= maxIdLength && idPattern.test(value);
}

const categorySchema = new mongoose.Schema({
  _id: catalogId,
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  image: { type: String, maxlength: 500, match: imagePattern },
  position,
}, schemaOptions);

const productSchema = new mongoose.Schema({
  _id: catalogId,
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  categoryId: { ...catalogId, ref: 'Category', index: true },
  price: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  previousPrice: {
    type: Number,
    validate: {
      validator(value) {
        return value == null || (Number.isSafeInteger(value) && value > this.price);
      },
      message: 'Previous price must be greater than the current price in cents.',
    },
  },
  image: {
    type: String,
    required: true,
    maxlength: 500,
    match: imagePattern,
  },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
  stock: { type: Number, default: 25, min: 0, validate: Number.isSafeInteger },
  position,
}, schemaOptions);

export const Category = mongoose.model('Category', categorySchema);
export const Product = mongoose.model('Product', productSchema);
