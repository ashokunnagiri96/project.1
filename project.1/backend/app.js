import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import taskRoutes from './routes/taskRoutes.js';
import { requireDatabase } from './middleware/dbMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.json({
      service: 'TaskFlow API',
      health: '/api/health',
    });
  }

  res.redirect('http://127.0.0.1:5173/');
});

// Health-check route (reports server and MongoDB status)
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    status: isDbConnected ? 'ok' : 'degraded',
    database: isDbConnected ? 'connected' : 'disconnected',
    message: isDbConnected
      ? 'TaskFlow API is running!'
      : 'TaskFlow API is running, but the database is disconnected.',
  });
});

// Task API routes (guarded against unavailable database)
app.use('/api/tasks', requireDatabase, taskRoutes);

// Centralized 404 and error handling middleware
app.use(notFound);
app.use(errorHandler);

export default app;
