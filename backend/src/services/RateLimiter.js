import config from '../config/config.js';

class RateLimiter {
  constructor() {
    this.config = config.rateLimit;
    this.requestTimestamps = new Map(); // sessionId -> array of timestamps
    this.tokenUsage = new Map(); // sessionId -> { date: string, tokens: number }
    this.startResetScheduler();
  }

  checkLimit(sessionId) {
    if (!this.config.enabled) {
      return { allowed: true };
    }

    const now = Date.now();
    
    // Get or initialize request timestamps for this session
    if (!this.requestTimestamps.has(sessionId)) {
      this.requestTimestamps.set(sessionId, []);
    }
    
    const timestamps = this.requestTimestamps.get(sessionId);
    
    // Remove timestamps older than 1 hour
    const oneHourAgo = now - (60 * 60 * 1000);
    const recentTimestamps = timestamps.filter(ts => ts > oneHourAgo);
    this.requestTimestamps.set(sessionId, recentTimestamps);
    
    // Check per-minute limit
    const oneMinuteAgo = now - (60 * 1000);
    const requestsThisMinute = recentTimestamps.filter(ts => ts > oneMinuteAgo).length;
    
    if (requestsThisMinute >= this.config.maxRequestsPerMinute) {
      return {
        allowed: false,
        retryAfter: 60,
        reason: `Rate limit exceeded: Maximum ${this.config.maxRequestsPerMinute} requests per minute`,
        currentUsage: {
          requestsThisMinute,
          requestsThisHour: recentTimestamps.length,
          tokensToday: this.getTodayTokenUsage(sessionId)
        }
      };
    }
    
    // Check per-hour limit
    if (recentTimestamps.length >= this.config.maxRequestsPerHour) {
      return {
        allowed: false,
        retryAfter: 3600,
        reason: `Rate limit exceeded: Maximum ${this.config.maxRequestsPerHour} requests per hour`,
        currentUsage: {
          requestsThisMinute,
          requestsThisHour: recentTimestamps.length,
          tokensToday: this.getTodayTokenUsage(sessionId)
        }
      };
    }
    
    // Check daily token limit
    const tokensToday = this.getTodayTokenUsage(sessionId);
    if (tokensToday >= this.config.maxTokensPerDay) {
      return {
        allowed: false,
        retryAfter: this.getSecondsUntilMidnight(),
        reason: `Daily token limit exceeded: Maximum ${this.config.maxTokensPerDay} tokens per day`,
        currentUsage: {
          requestsThisMinute,
          requestsThisHour: recentTimestamps.length,
          tokensToday
        }
      };
    }
    
    return {
      allowed: true,
      currentUsage: {
        requestsThisMinute,
        requestsThisHour: recentTimestamps.length,
        tokensToday
      }
    };
  }

  recordRequest(sessionId, tokensUsed = 0) {
    // Record timestamp
    const timestamps = this.requestTimestamps.get(sessionId) || [];
    timestamps.push(Date.now());
    this.requestTimestamps.set(sessionId, timestamps);
    
    // Record token usage
    const today = this.getTodayDateString();
    const usage = this.tokenUsage.get(sessionId) || { date: today, tokens: 0 };
    
    // Reset if it's a new day
    if (usage.date !== today) {
      usage.date = today;
      usage.tokens = 0;
    }
    
    usage.tokens += tokensUsed;
    this.tokenUsage.set(sessionId, usage);
  }

  getTodayTokenUsage(sessionId) {
    const today = this.getTodayDateString();
    const usage = this.tokenUsage.get(sessionId);
    
    if (!usage || usage.date !== today) {
      return 0;
    }
    
    return usage.tokens;
  }

  getTodayDateString() {
    return new Date().toISOString().split('T')[0];
  }

  getSecondsUntilMidnight() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    return Math.floor((midnight - now) / 1000);
  }

  resetCounters() {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    
    // Clean up old timestamps
    for (const [sessionId, timestamps] of this.requestTimestamps.entries()) {
      const recentTimestamps = timestamps.filter(ts => ts > oneHourAgo);
      if (recentTimestamps.length === 0) {
        this.requestTimestamps.delete(sessionId);
      } else {
        this.requestTimestamps.set(sessionId, recentTimestamps);
      }
    }
    
    // Clean up old token usage
    const today = this.getTodayDateString();
    for (const [sessionId, usage] of this.tokenUsage.entries()) {
      if (usage.date !== today) {
        this.tokenUsage.delete(sessionId);
      }
    }
  }

  startResetScheduler() {
    // Run cleanup every 10 minutes
    setInterval(() => {
      this.resetCounters();
    }, 10 * 60 * 1000);
    
    console.log('🔄 Rate limiter cleanup scheduler started');
  }

  getStats() {
    return {
      enabled: this.config.enabled,
      limits: {
        requestsPerMinute: this.config.maxRequestsPerMinute,
        requestsPerHour: this.config.maxRequestsPerHour,
        tokensPerDay: this.config.maxTokensPerDay
      },
      activeSessions: this.requestTimestamps.size,
      totalTokensToday: Array.from(this.tokenUsage.values())
        .filter(u => u.date === this.getTodayDateString())
        .reduce((sum, u) => sum + u.tokens, 0)
    };
  }
}

// Singleton instance
const rateLimiter = new RateLimiter();

export default rateLimiter;
