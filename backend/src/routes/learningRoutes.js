import express from 'express';
import sessionManager from '../services/SessionManager.js';
import llmAPIClient from '../services/LLMAPIClient.js';
import promptGenerator from '../services/PromptGenerator.js';
import responseFormatter from '../services/ResponseFormatter.js';
import rateLimiter from '../services/RateLimiter.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// Explain concept
router.post('/explain', async (req, res, next) => {
  try {
    const { sessionId, concept, requestType = 'simple' } = req.body;

    // Validate input
    if (!sessionId || !concept) {
      throw new AppError('Missing required fields: sessionId and concept', 400, 'INVALID_INPUT');
    }

    // Check session
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new AppError('Invalid session', 401, 'INVALID_SESSION');
    }

    // Check rate limit
    const limitStatus = rateLimiter.checkLimit(sessionId);
    if (!limitStatus.allowed) {
      throw new AppError(limitStatus.reason, 429, 'RATE_LIMIT_EXCEEDED', {
        retryAfter: limitStatus.retryAfter,
        currentUsage: limitStatus.currentUsage
      });
    }

    // Update session activity
    sessionManager.updateActivity(sessionId);

    // Generate prompt
    const prompt = promptGenerator.generateConceptPrompt(concept, requestType);

    // Call LLM API
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    // Record request
    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    // Format response
    const formattedResponse = responseFormatter.formatLearningResponse(
      llmResponse.content,
      requestType
    );

    res.json({
      success: true,
      data: formattedResponse
    });
  } catch (error) {
    next(error);
  }
});

export default router;
