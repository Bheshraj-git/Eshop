import { once } from 'node:events';
import mongoose from 'mongoose';
import createApp from './app.js';
import { closeDatabase, connectDatabase } from './database.js';

async function checkDatabase() {
  const { db, readyState } = mongoose.connection;
  if (readyState !== 1) return false;

  try {
    await db.command({ ping: 1 }, { timeoutMS: 2000 });
    return true;
  } catch {
    return false;
  }
}

async function start() {
  const host = process.env.HOST?.trim() || '127.0.0.1';
  const portValue = process.env.PORT?.trim() || '3001';
  const port = Number(portValue);

  if (!/^\d+$/.test(portValue) || port < 1 || port > 65535) {
    console.error('PORT must be an integer from 1 to 65535.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  mongoose.connection.on('error', () => console.error('MongoDB connection error.'));
  const app = createApp(checkDatabase);
  let server;

  try {
    server = app.listen(port, host);
    await once(server, 'listening');
  } catch {
    console.error('API startup failed. Check HOST and PORT.');
    process.exitCode = 1;
    await closeDatabase();
    return;
  }

  function shutdown() {
    if (!server.listening) return;
    server.close(async (error) => {
      if (error) {
        console.error('Failed to close the HTTP server.');
        process.exitCode = 1;
      }
      await closeDatabase();
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  console.log(`API listening on ${host}:${port} with MongoDB connected.`);
}

await start();
