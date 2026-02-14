import { v4 as uuidv4 } from 'uuid';
import config from '../config/config.js';

class SessionManager {
  constructor() {
    this.sessions = new Map();
    this.startCleanupScheduler();
  }

  createSession() {
    const sessionId = uuidv4();
    const session = {
      id: sessionId,
      createdAt: new Date(),
      lastActivity: new Date(),
      notes: [],
      requestHistory: [],
      requestCount: 0,
      tokenUsage: 0
    };
    
    this.sessions.set(sessionId, session);
    console.log(`✅ Session created: ${sessionId}`);
    return sessionId;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId) || null;
  }

  updateActivity(sessionId) {
    const session = this.getSession(sessionId);
    if (session) {
      session.lastActivity = new Date();
      session.requestCount++;
    }
  }

  saveNote(sessionId, note) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    if (session.notes.length >= config.session.maxNotesPerSession) {
      throw new Error(`Maximum notes limit (${config.session.maxNotesPerSession}) reached for this session`);
    }

    const noteWithId = {
      id: uuidv4(),
      ...note,
      timestamp: new Date(),
      sessionId
    };

    session.notes.push(noteWithId);
    return noteWithId.id;
  }

  getNotes(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) {
      return [];
    }
    return session.notes;
  }

  deleteNote(sessionId, noteId) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const initialLength = session.notes.length;
    session.notes = session.notes.filter(note => note.id !== noteId);
    
    return session.notes.length < initialLength;
  }

  recordTokenUsage(sessionId, tokensUsed) {
    const session = this.getSession(sessionId);
    if (session) {
      session.tokenUsage += tokensUsed;
    }
  }

  cleanupExpiredSessions() {
    const now = Date.now();
    const expirationMs = config.session.expirationHours * 60 * 60 * 1000;
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      const inactiveTime = now - session.lastActivity.getTime();
      if (inactiveTime > expirationMs) {
        this.sessions.delete(sessionId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`🧹 Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  startCleanupScheduler() {
    const intervalMs = config.session.cleanupIntervalMinutes * 60 * 1000;
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, intervalMs);
    console.log(`🔄 Session cleanup scheduler started (every ${config.session.cleanupIntervalMinutes} minutes)`);
  }

  getStats() {
    return {
      totalSessions: this.sessions.size,
      sessions: Array.from(this.sessions.values()).map(s => ({
        id: s.id,
        createdAt: s.createdAt,
        lastActivity: s.lastActivity,
        requestCount: s.requestCount,
        tokenUsage: s.tokenUsage,
        notesCount: s.notes.length
      }))
    };
  }
}

// Singleton instance
const sessionManager = new SessionManager();

export default sessionManager;
