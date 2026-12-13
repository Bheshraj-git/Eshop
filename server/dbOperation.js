import mongoose from 'mongoose';
import HttpError from './httpError.js';

const { MongoNetworkError, MongoOperationTimeoutError, MongoServerSelectionError } = mongoose.mongo;

/**
 * Runs a Mongoose operation and translates transient connectivity or timeout
 * failures into HTTP 503 so callers receive a consistent service-unavailable response.
 */
export async function runDb(operation, unavailableMessage = 'Service temporarily unavailable.') {
  if (mongoose.connection.readyState !== 1) {
    throw new HttpError(503, unavailableMessage);
  }

  try {
    return await operation();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (
      mongoose.connection.readyState !== 1
      || error instanceof MongoNetworkError
      || error instanceof MongoOperationTimeoutError
      || error instanceof MongoServerSelectionError
    ) {
      throw new HttpError(503, unavailableMessage);
    }
    throw error;
  }
}

/**
 * Rejects non-JSON POST/PATCH payloads with 415 so browser simple-form
 * requests cannot bypass same-origin JSON API expectations.
 */
export function requireJson(request) {
  if (!request.is('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json.');
  }
}
