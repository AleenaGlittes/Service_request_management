const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const requestRoutes = require('./routes/requestRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');
const AppError = require('./utils/AppError');

const app = express();

// Security headers
app.use(helmet());

const getAllowedOrigins = () => {
  const configured = process.env.FRONTEND_URL || 'http://localhost:5173';
  return configured.split(',').map((origin) => origin.trim().replace(/\/$/, ''));
};

// CORS configured for cookie-based auth
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = getAllowedOrigins();
      // Allow requests with no Origin header (e.g., server-to-server, Supertest, curl)
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy.', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
  })
);

// Basic CSRF defense: validate Origin/Referer on state-changing requests
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
app.use((req, _res, next) => {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }
  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (origin && !allowedOrigins.includes(origin.replace(/\/$/, ''))) {
    return next(new AppError('Cross-site request blocked.', 403));
  }

  if (!origin && referer) {
    const isAllowedReferer = allowedOrigins.some((allowed) => referer.startsWith(allowed));
    if (!isAllowedReferer) {
      return next(new AppError('Cross-site request blocked.', 403));
    }
  }

  return next();
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);

// 404 handler for unknown API routes
app.use((req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// Centralized error handler
app.use(errorMiddleware);

module.exports = app;
