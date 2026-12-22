import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import app from '../app.js';

let connectPromise = null;

/**
 * Vercel Serverless Function entrypoint for the ARRMORA Express API.
 * Reuses warm MongoDB connections across invocations.
 */
export default async function handler(req, res) {
  if (mongoose.connection.readyState !== 1) {
    if (!connectPromise) {
      connectPromise = connectDB().catch((err) => {
        connectPromise = null;
        throw err;
      });
    }
    await connectPromise;
  }

  return app(req, res);
}
