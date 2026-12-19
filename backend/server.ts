// Load environment variables FIRST before any other imports
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { errorHandler } from './middleware/errorHandler';
import { authRoutes } from './routes/auth';
import { workoutRoutes } from './routes/workouts';
import { mealRoutes } from './routes/meals';
import { activityRoutes } from './routes/activities';
import { guildRoutes } from './routes/guilds';
import { dashboardRoutes } from './routes/dashboard';
import { aiCoachRoutes } from './routes/aiCoach';
import { userRoutes } from './routes/users';
import { hydrationRoutes } from './routes/hydration';
import worldMapRoutes from './routes/worldMap';

// Debug: Check if env vars are loaded
console.log('Environment check:');
console.log('- PORT:', process.env.PORT);
console.log('- GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY);
console.log('- MONGODB_URI exists:', !!process.env.MONGODB_URI);
console.log('- MONGODB_URI target:', process.env.MONGODB_URI ? (process.env.MONGODB_URI.startsWith('mongodb+srv://') ? 'MongoDB Atlas (Cloud)' : 'Custom MongoDB URI') : 'DEFAULT LOCALHOST (mongodb://localhost:27017/fitquest)');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fitquest';

// Middleware
app.use(helmet({
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false
}));

const allowedOrigins = [
  'http://localhost:3000',
  'https://fitquest-tj30.onrender.com',
  process.env.FRONTEND_URL
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith('.onrender.com') ||
      origin.endsWith('.vercel.app') ||
      origin.endsWith('.run.app') ||
      origin.startsWith('http://localhost:')
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true
}));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'FitQuest API is running', health: '/health' });
});

// Health checks
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/guilds', guildRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai-coach', aiCoachRoutes);
app.use('/api/hydration', hydrationRoutes);
app.use('/api/world-map', worldMapRoutes);

// Offline database fallback middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (
    err?.name === 'MongooseError' ||
    err?.name === 'MongoNetworkError' ||
    (typeof err?.message === 'string' && err.message.includes('buffering timed out'))
  ) {
    console.warn('[AI Studio] Database offline — returning fallback response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  next(err);
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Fail fast when MongoDB is unreachable instead of hanging requests
mongoose.set('bufferCommands', false);

let dbConnectionPromise: Promise<typeof mongoose | null> | null = null;

export function ensureDatabaseConnection(): Promise<typeof mongoose | null> {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }
  if (!dbConnectionPromise) {
    console.log(`⏳ Connecting to MongoDB at ${MONGODB_URI.startsWith('mongodb+srv://') ? 'MongoDB Atlas (Cloud)...' : MONGODB_URI}...`);
    dbConnectionPromise = mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .then((conn) => {
        console.log('✅ Connected to MongoDB');
        return conn;
      })
      .catch(() => {
        console.warn('MongoDB not connected — some features may not work');
        dbConnectionPromise = null;
        return null;
      });
  }
  return dbConnectionPromise;
}

const isDirectExecution =
  typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module;

if (isDirectExecution) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  });
  void ensureDatabaseConnection();
}

export default app;



