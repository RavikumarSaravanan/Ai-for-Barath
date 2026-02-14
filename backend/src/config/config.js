import dotenv from 'dotenv';

dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  environment: process.env.NODE_ENV || 'development',
  
  // Demo mode - set to true to use mock responses instead of OpenAI API
  demoMode: process.env.DEMO_MODE === 'true',
  
  llm: {
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    timeout: 30000,
    maxRetries: 3
  },
  
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED === 'true',
    maxRequestsPerMinute: parseInt(process.env.MAX_REQUESTS_PER_MINUTE) || 10,
    maxRequestsPerHour: parseInt(process.env.MAX_REQUESTS_PER_HOUR) || 100,
    maxTokensPerDay: parseInt(process.env.MAX_TOKENS_PER_DAY) || 50000
  },
  
  session: {
    expirationHours: parseInt(process.env.SESSION_EXPIRATION_HOURS) || 24,
    cleanupIntervalMinutes: parseInt(process.env.SESSION_CLEANUP_INTERVAL_MINUTES) || 60,
    maxNotesPerSession: parseInt(process.env.MAX_NOTES_PER_SESSION) || 100
  },
  
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
  }
};

export default config;
