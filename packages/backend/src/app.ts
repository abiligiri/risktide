import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import positionsRouter from './routes/positions';
import riskRouter from './routes/risk';
import alertsRouter from './routes/alerts';
import tradesRouter from './routes/trades';

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/positions', positionsRouter);
app.use('/api/risk', riskRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/trades', tradesRouter);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString(),
  });
});

export default app;
