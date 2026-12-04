import mongoose from 'mongoose';
import HttpError from '../httpError.js';
import { ContactMessage, Subscriber } from '../models/engagement.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;

async function runDb(operation) {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, 'Service temporarily unavailable.');
  }
  try {
    return await operation();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (mongoose.connection.readyState !== 1 || error instanceof MongoNetworkError
      || error instanceof MongoOperationTimeoutError || error instanceof MongoServerSelectionError) {
      throw new HttpError(503, 'Service temporarily unavailable.');
    }
    throw error;
  }
}

export async function submitContact(request, response) {
  if (!request.is('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  const subject = typeof request.body?.subject === 'string' ? request.body.subject.trim() : '';
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : '';

  if (!name || name.length > 120) throw new HttpError(400, 'Enter your name (1 to 120 characters).');
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (!subject || subject.length > 160) throw new HttpError(400, 'Enter a subject (1 to 160 characters).');
  if (!message || message.length > 4000) throw new HttpError(400, 'Enter your message (1 to 4000 characters).');

  await runDb(() => ContactMessage.create({ name, email, subject, message }));
  response.status(201).json({ ok: true, message: 'Message received. Our support team will reply soon.' });
}

export async function subscribeNewsletter(request, response) {
  if (!request.is('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }

  await runDb(() => Subscriber.updateOne(
    { email },
    { $setOnInsert: { email } },
    { upsert: true },
  ));
  response.status(201).json({ ok: true, message: 'Subscribed! Watch your inbox for deals.' });
}
