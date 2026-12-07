import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import HttpError from '../httpError.js';
import { Session, User } from '../models/auth.js';

const SESSION_COOKIE = 'eshop_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SALT_ROUNDS = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;

function isTransientMongoError(error) {
  return mongoose.connection.readyState !== 1
    || error instanceof MongoNetworkError
    || error instanceof MongoOperationTimeoutError
    || error instanceof MongoServerSelectionError;
}

async function runDb(operation) {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, 'Authentication service temporarily unavailable.');
  }

  try {
    return await operation();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (isTransientMongoError(error)) {
      throw new HttpError(503, 'Authentication service temporarily unavailable.');
    }
    throw error;
  }
}

function toUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'customer',
  };
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function parseCookies(header) {
  const cookies = new Map();
  if (typeof header !== 'string' || !header) return cookies;

  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index <= 0) continue;
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (name) cookies.set(name, decodeURIComponent(value));
  }
  return cookies;
}

function cookieOptions(includeMaxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false',
    ...(includeMaxAge ? { maxAge: SESSION_TTL_MS } : {}),
  };
}

function requireJson(request) {
  if (!request.is('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }
}

function readCredentials(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  return { email, password };
}

async function createSession(userId, response) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await runDb(() => Session.create({ _id: hashToken(token), userId, expiresAt }));
  response.cookie(SESSION_COOKIE, token, cookieOptions(true));
}

export async function register(request, response) {
  requireJson(request);
  const { email, password } = readCredentials(request.body);
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  const confirmation = request.body?.confirmation;

  if (!name || name.length > 120) {
    throw new HttpError(400, 'Enter your name (1 to 120 characters).');
  }
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new HttpError(400, 'Password must be between 8 and 128 characters.');
  }
  if (confirmation !== undefined && confirmation !== password) {
    throw new HttpError(400, 'Enter the same password in both fields.');
  }

  const existing = await runDb(() => User.findOne({ email }).select('_id').lean().setOptions({ timeoutMS: 2000 }));
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  let user;
  try {
    user = await runDb(() => User.create({ name, email, passwordHash }));
  } catch (error) {
    if (error?.code === 11000) {
      throw new HttpError(409, 'An account with this email already exists.');
    }
    throw error;
  }

  await createSession(user._id, response);
  response.status(201).json({ user: toUser(user) });
}

export async function login(request, response) {
  requireJson(request);
  const { email, password } = readCredentials(request.body);

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email) || !password || password.length > 128) {
    throw new HttpError(400, 'Enter a valid email address and password.');
  }

  const user = await runDb(() => User.findOne({ email }).lean().setOptions({ timeoutMS: 2000 }));
  if (!user) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  await createSession(user._id, response);
  response.json({ user: toUser(user) });
}

export async function logout(request, response) {
  requireJson(request);
  const token = parseCookies(request.headers.cookie).get(SESSION_COOKIE);
  if (token) {
    await runDb(() => Session.deleteOne({ _id: hashToken(token) }).setOptions({ timeoutMS: 2000 }));
  }
  response.clearCookie(SESSION_COOKIE, cookieOptions(false));
  response.json({ ok: true });
}

export async function requireAuth(request, _response, next) {
  const token = parseCookies(request.headers.cookie).get(SESSION_COOKIE);
  if (!token) {
    throw new HttpError(401, 'Authentication required.');
  }

  const tokenHash = hashToken(token);
  const session = await runDb(() => Session.findOne({
    _id: tokenHash,
    expiresAt: { $gt: new Date() },
  }).lean().setOptions({ timeoutMS: 2000 }));

  if (!session) {
    throw new HttpError(401, 'Authentication required.');
  }

  const user = await runDb(() => User.findById(session.userId)
    .select('_id name email role')
    .lean()
    .setOptions({ timeoutMS: 2000 }));

  if (!user) {
    throw new HttpError(401, 'Authentication required.');
  }

  request.user = toUser(user);
  next();
}

export function requireAdmin(request, _response, next) {
  if (!request.user || request.user.role !== 'admin') {
    throw new HttpError(403, 'Administrator access required.');
  }
  next();
}

export function getCurrentUser(request, response) {
  response.set('Cache-Control', 'no-store');
  response.json({ user: request.user });
}

export async function updateCurrentUser(request, response) {
  requireJson(request);
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
  if (!name || name.length > 120) {
    throw new HttpError(400, 'Enter your name (1 to 120 characters).');
  }

  const updated = await runDb(() => User.findByIdAndUpdate(
    request.user.id,
    { $set: { name } },
    { new: true, runValidators: true },
  ).select('_id name email role').lean().setOptions({ timeoutMS: 2000 }));

  if (!updated) {
    throw new HttpError(404, 'Account not found.');
  }

  response.json({ user: toUser(updated) });
}
