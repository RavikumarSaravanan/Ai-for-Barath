import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import LearningAssistant from './components/LearningAssistant';
import DeveloperTools from './components/DeveloperTools';
import KnowledgeManager from './components/KnowledgeManager';
import apiClient from './utils/apiClient';
import './styles/App.css';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.post('/session/create');
      if (response.success && response.data.sessionId) {
        setSessionId(response.data.sessionId);
        console.log('✅ Session initialized:', response.data.sessionId);
      } else {
        throw new Error('Failed to create session');
      }
    } catch (err) {
      console.error('Failed to initialize session:', err);
      setError('Failed to connect to server. Please check if the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="spinner"></div>
        <p>Initializing NextGenBuilders 
 AI...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <h2>⚠️ Connection Error</h2>
        <p>{error}</p>
        <button onClick={initializeSession} className="retry-button">
          Retry Connection
        </button>
        <div className="error-help">
          <p>Make sure the backend server is running:</p>
          <code>cd backend && npm run dev</code>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <h1>🎓 NextGenBuilders 
 AI</h1>
          <p className="tagline">AI-Powered Learning & Developer Productivity</p>
        </header>
        
        <Navigation />
        
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/learning" replace />} />
            <Route path="/learning" element={<LearningAssistant sessionId={sessionId} />} />
            <Route path="/developer" element={<DeveloperTools sessionId={sessionId} />} />
            <Route path="/knowledge" element={<KnowledgeManager sessionId={sessionId} />} />
          </Routes>
        </main>
        
        <footer className="app-footer">
          <p>Built for AWS AI for Bharat Hackathon | Team: NextGenBuilders AI</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
