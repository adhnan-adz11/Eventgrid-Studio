import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, getDbState } from './config/db.js';
import blueprintRoutes, { seedDefaultDataIfNeeded } from './routes/blueprintRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '15mb' }));

// Health and DB status endpoint
app.get('/api/health', (req, res) => {
  const db = getDbState();
  res.json({
    status: 'online',
    appName: 'Event Blueprint & Venue Architect API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: db
  });
});

// Blueprint CRUD routes
app.use('/api/blueprints', blueprintRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('Event Blueprint Designer API is operational. Access /api/blueprints or /api/health');
});

// Start Server
const startServer = async () => {
  await connectDB();
  await seedDefaultDataIfNeeded();

  app.listen(PORT, () => {
    console.log(`\x1b[36m====================================================\x1b[0m`);
    console.log(`\x1b[36m🚀 Event Blueprint Server running on http://localhost:${PORT}\x1b[0m`);
    console.log(`\x1b[36m📡 Health check: http://localhost:${PORT}/api/health\x1b[0m`);
    console.log(`\x1b[36m====================================================\x1b[0m`);
  });
};

startServer().catch(err => {
  console.error('Fatal Server Startup Error:', err);
});
