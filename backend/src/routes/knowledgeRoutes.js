import express from 'express';
import sessionManager from '../services/SessionManager.js';
import llmAPIClient from '../services/LLMAPIClient.js';
import promptGenerator from '../services/PromptGenerator.js';
import responseFormatter from '../services/ResponseFormatter.js';
import rateLimiter from '../services/RateLimiter.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// Summarize content
router.post('/summarize', async (req, res, next) => {
  try {
    const { sessionId, content } = req.body;

    if (!sessionId || !content) {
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

    const prompt = promptGenerator.generateSummaryPrompt(content);
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    const formattedResponse = responseFormatter.formatKnowledgeResponse(
      llmResponse.content,
      'summarize'
    );

    res.json({
      success: true,
      data: formattedResponse
    });
  } catch (error) {
    next(error);
  }
});

// Generate learning path
router.post('/learning-path', async (req, res, next) => {
  try {
    const { sessionId, skill, currentLevel } = req.body;

    if (!sessionId || !skill) {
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

    const prompt = promptGenerator.generateLearningPathPrompt(skill, currentLevel);
    const llmResponse = await llmAPIClient.sendRequest(prompt);

    rateLimiter.recordRequest(sessionId, llmResponse.tokensUsed);
    sessionManager.recordTokenUsage(sessionId, llmResponse.tokensUsed);

    const formattedResponse = responseFormatter.formatKnowledgeResponse(
      llmResponse.content,
      'learningPath'
    );

    res.json({
      success: true,
      data: formattedResponse
    });
  } catch (error) {
    next(error);
  }
});

// Save note
router.post('/notes', async (req, res, next) => {
  try {
    const { sessionId, content, category } = req.body;

    if (!sessionId || !content) {
      throw new AppError('Missing required fields', 400, 'INVALID_INPUT');
    }

    const noteId = sessionManager.saveNote(sessionId, {
      content,
      category: category || 'general'
    });

    res.json({
      success: true,
      data: { noteId, timestamp: new Date() }
    });
  } catch (error) {
    next(error);
  }
});

// Get notes
router.get('/notes/:sessionId', (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const notes = sessionManager.getNotes(sessionId);

    res.json({
      success: true,
      data: { notes }
    });
  } catch (error) {
    next(error);
  }
});

// Delete note
router.delete('/notes/:sessionId/:noteId', (req, res, next) => {
  try {
    const { sessionId, noteId } = req.params;
    const deleted = sessionManager.deleteNote(sessionId, noteId);

    res.json({
      success: true,
      data: { deleted }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
