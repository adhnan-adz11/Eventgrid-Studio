import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbState = {
  connected: false,
  mode: 'local-fallback',
  message: 'Connecting to MongoDB...'
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_blueprint_db';
  try {
    mongoose.set('strictQuery', false);
    // Connect with a fast 2.5s server selection timeout so local dev never hangs
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500
    });
    dbState = {
      connected: true,
      mode: 'mongodb',
      message: `Connected to MongoDB at ${uri}`
    };
    console.log(`\x1b[32m✔ MongoDB connected successfully: ${uri}\x1b[0m`);
  } catch (error) {
    dbState = {
      connected: false,
      mode: 'local-fallback',
      message: `MongoDB not found locally (${error.message}). Using persistent local store.`
    };
    console.log(`\x1b[33mℹ MongoDB not available locally. Seamlessly running in High-Performance Local Storage Mode.\x1b[0m`);
  }
};

export const getDbState = () => dbState;
