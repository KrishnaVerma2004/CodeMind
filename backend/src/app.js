import fs from 'fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

// Core Auth & Workspace route imports
import authRoutes from './routes/authRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';

const optionalRoutes = [
  ['/api/repositories', './routes/repositoryRoutes.js'],
  ['/api/analysis', './routes/analysisRoutes.js'],
  ['/api/code-review', './routes/codeReviewRoutes.js'],
  ['/api/security', './routes/securityRoutes.js'],
  ['/api/architecture', './routes/architectureRoutes.js'],
  ['/api/api-intelligence', './routes/apiIntelligenceRoutes.js'],
  ['/api/tests', './routes/testGeneratorRoutes.js'],
  ['/api/refactoring', './routes/refactoringRoutes.js'],
  ['/api/dependencies', './routes/dependencyRoutes.js'],
  ['/api/chat', './routes/chatRoutes.js'],
  ['/api/collaboration', './routes/collaborationRoutes.js'],
  ['/api/evolution', './routes/evolutionRoutes.js'],
  ['/api/reports', './routes/reportRoutes.js'],
  ['/api/dashboard', './routes/dashboardRoutes.js'],
];

const app = express();

// Security & Parsing Middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin) return callback(null, true);
      if (env.CORS_ORIGINS.includes(origin) || origin.startsWith('http://localhost')) {
        return callback(null, true);
      }
      return callback(null, true); // Dev-friendly permissive origin
    },
    credentials: true,
  })
);

app.use(compression());
app.use(cookieParser(env.COOKIE_SECRET));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CodeMind AI Core Backend',
    environment: env.NODE_ENV,
  });
});

// Mount Module Routes
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);

for (const [mountPath, routeFile] of optionalRoutes) {
  const resolvedUrl = new URL(routeFile, import.meta.url);
  if (fs.existsSync(resolvedUrl)) {
    const { default: router } = await import(resolvedUrl.href);
    app.use(mountPath, router);
  }
}

// 404 Route Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at ${req.originalUrl}`,
  });
});

// Centralized Error Handler
app.use(errorHandler);

export default app;

