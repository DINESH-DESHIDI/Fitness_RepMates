import mongoose from 'mongoose';

let dbConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[REP MATES] No MONGODB_URI set — running API in stateless demo mode.');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    dbConnected = true;
    console.log('[REP MATES] MongoDB connected');
    return true;
  } catch (err) {
    console.warn(`[REP MATES] MongoDB unreachable (${err.message}). Running in demo mode.`);
    dbConnected = false;
    return false;
  }
}

export function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}
