import express from 'express';
import sessionManager from '../services/SessionManager.js';

const router = express.Router();

// Create new session
router.post('/create', (req, res) => {
  try {
    const sessionId = sessionManager.createSession();
    res.json({
      success: true,
      data: { sessionId }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SESSION_CREATE_ERROR',
        message: error.message
      }
    });
  }
});

// Validate session
router.get('/validate/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = sessionManager.getSession(sessionId);
  
  res.json({
    success: true,
    data: { valid: !!session }
  });
});

export default router;
