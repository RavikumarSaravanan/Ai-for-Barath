import express from 'express';
import sessionManager from '../services/SessionManager.js';
import llmAPIClient from '../services/LLMAPIClient.js';
import promptGenerator from '../services/PromptGenerator.js';
import responseFormatter from '../services/ResponseFormatter.js';
import rateLimiter from '../services/RateLimiter.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// Explain code
router.post('/explain-code', async (req, res, next) => {
  try {
    const { sessionId, code, language = 'unknown' } = req.body;

    if (!sessionId || !code) {
      throw new AppError('Missing required fields', 400, 'INVALID_INPUT');
    }

    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new AppError('Invalid session', 401, 'INVALID_SESSION');
    }

    const limitStatus = rateLimiter.checkLimit(sessionId);
    if (!limitStatus.allowed) {
      throw new AppError(limitStatus.reason, 429, 'RATE_LIMIT_EXCEEDED');
    }

    sessionManager.updateActivity(sessionId);

    const prompt = promptGenerator.generateCodeExplanationPrompt(code, language);
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    const formattedResponse = responseFormatter.formatCodeResponse(
      llmResponse.content,
      'explain'
    );

    res.json({
      success: true,
      data: { ...formattedResponse, detectedLanguage: language }
    });
  } catch (error) {
    next(error);
  }
});

// Debug code
router.post('/debug', async (req, res, next) => {
  try {
    const { sessionId, code, errorMessage, language = 'unknown' } = req.body;

    if (!sessionId || !code || !errorMessage) {
      throw new AppError('Missing required fields', 400, 'INVALID_INPUT');
    }

    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new AppError('Invalid session', 401, 'INVALID_SESSION');
    }

    const limitStatus = rateLimiter.checkLimit(sessionId);
    if (!limitStatus.allowed) {
      throw new AppError(limitStatus.reason, 429, 'RATE_LIMIT_EXCEEDED');
    }

    sessionManager.updateActivity(sessionId);

    const prompt = promptGenerator.generateDebugPrompt(code, errorMessage, language);
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    const formattedResponse = responseFormatter.formatCodeResponse(
      llmResponse.content,
      'debug'
    );

    res.json({
      success: true,
      data: formattedResponse
    });
  } catch (error) {
    next(error);
  }
});

// Generate code
router.post('/generate-code', async (req, res, next) => {
  try {
    const { sessionId, description, language } = req.body;

    if (!sessionId || !description || !language) {
      throw new AppError('Missing required fields', 400, 'INVALID_INPUT');
    }

    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new AppError('Invalid session', 401, 'INVALID_SESSION');
    }

    const limitStatus = rateLimiter.checkLimit(sessionId);
    if (!limitStatus.allowed) {
      throw new AppError(limitStatus.reason, 429, 'RATE_LIMIT_EXCEEDED');
    }

    sessionManager.updateActivity(sessionId);

    const prompt = promptGenerator.generateCodeGenerationPrompt(description, language);
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    const formattedResponse = responseFormatter.formatCodeResponse(
      llmResponse.content,
      'generate'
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
