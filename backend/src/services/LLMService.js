import config from '../config/config.js';
import llmAPIClient from './LLMAPIClient.js';
import mockLLMClient from './MockLLMClient.js';

// Use mock client in demo mode, otherwise use real API client
const llmService = config.demoMode ? mockLLMClient : llmAPIClient;

console.log(`🤖 LLM Service Mode: ${config.demoMode ? 'DEMO (Mock Responses)' : 'PRODUCTION (OpenAI API)'}`);

export default llmService;
