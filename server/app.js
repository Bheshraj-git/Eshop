import express from 'express';
import HttpError from './httpError.js';
import adminRouter from './routes/admin.js';
import authRouter from './routes/auth.js';
import catalogRouter from './routes/catalog.js';
import engagementRouter from './routes/engagement.js';
import ordersRouter from './routes/orders.js';

/**
 * Builds the Express API application with health, catalog, auth, order,
 * engagement, and admin routes plus centralized JSON error handling.
 */
export default function createApp(checkDatabase) {
  const app = express();
  app.disable('x-powered-by');
  // Trust the first reverse-proxy hop (Render/Vercel) for client IP and HTTPS headers.
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', async (_request, response) => {
    response.set('Cache-Control', 'no-store');
    const connected = await checkDatabase();

    if (!connected) {
      return response.status(503).json({ status: 'unavailable', database: 'unavailable' });
    }

    return response.json({ status: 'ok', database: 'connected' });
  });

  app.use('/api', catalogRouter);
  app.use('/api', authRouter);
  app.use('/api', ordersRouter);
  app.use('/api', engagementRouter);
  app.use('/api', adminRouter);

  app.use((_request, response) => {
    response.status(404).json({ error: { message: 'Route not found.' } });
  });

  app.use((error, _request, response, next) => {
    if (response.headersSent) return next(error);
    if (error instanceof HttpError) {
      return response.status(error.status).json({ error: { message: error.message } });
    }
    if (error?.type === 'entity.parse.failed') {
      return response.status(400).json({ error: { message: 'Invalid JSON request body.' } });
    }
    if (error instanceof URIError && error.status === 400) {
      return response.status(400).json({ error: { message: 'Invalid URL.' } });
    }
    console.error('Unhandled API request error.');
    return response.status(500).json({ error: { message: 'Internal server error.' } });
  });

  return app;
}
