import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim() || '';
  if (!/^mongodb(?:\+srv)?:\/\//.test(uri)) {
    throw new Error('Set MONGODB_URI to a mongodb:// or mongodb+srv:// connection string.');
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  } catch {
    throw new Error('MongoDB connection failed. Check MONGODB_URI and database availability.');
  }
}

export async function closeDatabase() {
  try {
    await mongoose.disconnect();
  } catch {
    console.error('Failed to close the MongoDB connection.');
    process.exitCode = 1;
  }
}
