import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { setupSwagger } from './docs/swagger.js';

const app = express();

// Security & Parsing Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: (origin, callback) => callback(null, true),
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files for uploads (images, certificates)
app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

// Swagger API Documentation
setupSwagger(app);

// API Health Check & Root
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({
    status: 'online',
    academy: 'Cadence Dance Academy API',
    documentation: '/api-docs',
    health: '/health'
  });
});

// Main API Routes
app.use('/api', routes);

// Centralized Error Handling
app.use(errorHandler);

export default app;
