import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { authRoutes } from './routes/auth.routes';
import { accountRoutes } from './routes/account.routes';
import { dashboardRoutes } from './routes/dashboard.routes';
import { policyRoutes } from './routes/policy.routes';
import { securityRoutes } from './routes/security.routes';
import { costRoutes } from './routes/cost.routes';
import { activityRoutes } from './routes/activity.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/accounts', accountRoutes);
app.use('/api/v1/provision', accountRoutes); // Provisioning uses account routes
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/policies', policyRoutes);
app.use('/api/v1/security', securityRoutes);
app.use('/api/v1/costs', costRoutes);
app.use('/api/v1/activity', activityRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;

