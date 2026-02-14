import axios from 'axios';
import config from '../config/config.js';
import { AppError } from '../middleware/errorHandler.js';

class LLMAPIClient {
  constructor() {
    this.config = config.llm;
    this.circuitBreaker = {
      failureCount: 0,
      lastFailureTime: null,
      state: 'CLOSED', // CLOSED, OPEN, HALF_OPEN
      failureThreshold: 5,
      resetTimeout: 60000 // 1 minute
    };
  }

  async sendRequest(request) {
    // Check circuit breaker
    if (this.circuitBreaker.state === 'OPEN') {
      if (this.shouldAttemptReset()) {
        this.circuitBreaker.state = 'HALF_OPEN';
      } else {
        throw new AppError(
          'AI service is temporarily unavailable. Please try again in a few moments.',
          503,
          'LLM_API_UNAVAILABLE'
        );
      }
    }

    try {
      const response = await this.executeWithRetry(() => this.makeAPICall(request));
      this.onSuccess();
      return response;
    } catch (error) {
      this.onFailure();
      throw this.handleAPIError(error);
    }
  }

  async makeAPICall(request) {
    const { systemMessage, userMessage, temperature, maxTokens } = request;

    const payload = {
      model: this.config.model,
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: userMessage }
      ],
      temperature: temperature || 0.7,
      max_tokens: maxTokens || 1000
    };

    const response = await axios.post(
      `${this.config.baseURL}/chat/completions`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: this.config.timeout
      }
    );

    return {
      content: response.data.choices[0].message.content,
      tokensUsed: response.data.usage.total_tokens,
      finishReason: response.data.choices[0].finish_reason
    };
  }

  async executeWithRetry(operation, maxRetries = 3, baseDelay = 1000) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries - 1 || !this.isRetryable(error)) {
          throw error;
        }
        
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`⚠️  Retry attempt ${attempt + 1} after ${delay}ms`);
        await this.sleep(delay);
      }
    }
  }

  isRetryable(error) {
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return true;
    }
    
    if (error.response) {
      const retryableStatuses = [408, 429, 500, 502, 503, 504];
      return retryableStatuses.includes(error.response.status);
    }
    
    return false;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  handleAPIError(error) {
    if (error.response) {
      const status = error.response.status;
      
      if (status === 429) {
        return new AppError(
          'API rate limit exceeded. Please try again later.',
          429,
          'RATE_LIMIT_EXCEEDED',
          { retryAfter: 60 }
        );
      }
      
      if (status === 401) {
        return new AppError(
          'Invalid API key. Please check your configuration.',
          401,
          'INVALID_API_KEY'
        );
      }
      
      if (status === 503) {
        return new AppError(
          'AI service is temporarily unavailable. Please try again in a few moments.',
          503,
          'LLM_API_UNAVAILABLE'
        );
      }
    }

    if (error.code === 'ECONNREFUSED') {
      return new AppError(
        'Cannot connect to AI service. Please check your network connection.',
        503,
        'CONNECTION_REFUSED'
      );
    }

    return new AppError(
      error.message || 'An error occurred while communicating with the AI service.',
      500,
      'LLM_API_ERROR'
    );
  }

  onSuccess() {
    this.circuitBreaker.failureCount = 0;
    this.circuitBreaker.state = 'CLOSED';
  }

  onFailure() {
    this.circuitBreaker.failureCount++;
    this.circuitBreaker.lastFailureTime = new Date();
    
    if (this.circuitBreaker.failureCount >= this.circuitBreaker.failureThreshold) {
      this.circuitBreaker.state = 'OPEN';
      console.error('🔴 Circuit breaker OPEN - too many failures');
    }
  }

  shouldAttemptReset() {
    if (!this.circuitBreaker.lastFailureTime) return false;
    
    const timeSinceLastFailure = Date.now() - this.circuitBreaker.lastFailureTime.getTime();
    return timeSinceLastFailure >= this.circuitBreaker.resetTimeout;
  }

  validateAPIKey() {
    return !!this.config.apiKey && this.config.apiKey !== 'your_openai_api_key_here';
  }
}

// Singleton instance
const llmAPIClient = new LLMAPIClient();

export default llmAPIClient;
