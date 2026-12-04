import mongoose from 'mongoose';

const schemaOptions = { bufferCommands: false, versionKey: false, timestamps: true };

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  subject: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 4000 },
}, schemaOptions);

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true, index: true },
}, schemaOptions);

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
export const Subscriber = mongoose.model('Subscriber', subscriberSchema);
