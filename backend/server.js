import express from 'express';
import cors from 'cors';
import config from './src/config/config.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { requestLogger } from './src/middleware/requestLogger.js';

const app = express();

// Middleware
app.use(cors(config.cors));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: config.environment
  });
});

// API Routes (will be added)
app.get('/api', (req, res) => {
  res.json({ 
    message: 'KiroLearn AI API',
    version: '1.0.0',
    endpoints: {
      session: '/api/session',
      learning: '/api/learning',
      developer: '/api/developer',
      knowledge: '/api/knowledge'
    }
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 KiroLearn AI Backend running on port ${PORT}`);
  console.log(`📝 Environment: ${config.environment}`);
  console.log(`🌐 CORS enabled for: ${config.cors.origin}`);
});

export default app;
