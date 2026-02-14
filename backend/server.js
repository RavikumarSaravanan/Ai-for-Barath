import express from 'express';
import cors from 'cors';
import config from './src/config/config.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { requestLogger } from './src/middleware/requestLogger.js';
import sessionRoutes from './src/routes/sessionRoutes.js';
import learningRoutes from './src/routes/learningRoutes.js';
import developerRoutes from './src/routes/developerRoutes.js';
import knowledgeRoutes from './src/routes/knowledgeRoutes.js';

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

// API Key check endpoint (for debugging)
app.get('/api/check-config', (req, res) => {
  const apiKeyPresent = !!config.llm.apiKey;
  const apiKeyValid = config.llm.apiKey && config.llm.apiKey !== 'your_openai_api_key_here';
  const apiKeyLength = config.llm.apiKey ? config.llm.apiKey.length : 0;
  const apiKeyPrefix = config.llm.apiKey ? config.llm.apiKey.substring(0, 10) + '...' : 'none';
  
  res.json({
    apiKeyPresent,
    apiKeyValid,
    apiKeyLength,
    apiKeyPrefix,
    model: config.llm.model,
    baseURL: config.llm.baseURL
  });
});

// API Routes
app.get('/api', (req, res) => {
  res.json({ 
    message: 'NextGenBuilders  AI API',
    version: '1.0.0',
    endpoints: {
      session: '/api/session',
      learning: '/api/learning',
      developer: '/api/developer',
      knowledge: '/api/knowledge'
    }
  });
});

app.use('/api/session', sessionRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/developer', developerRoutes);
app.use('/api/knowledge', knowledgeRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 NextGenBuilders 
 AI Backend running on port ${PORT}`);
  console.log(`📝 Environment: ${config.environment}`);
  console.log(`🌐 CORS enabled for: ${config.cors.origin}`);
});

export default app;
