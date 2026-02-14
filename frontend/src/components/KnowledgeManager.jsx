import React, { useState } from 'react';
import apiClient from '../utils/apiClient';
import '../styles/KnowledgeManager.css';

function KnowledgeManager({ sessionId }) {
  const [activeTab, setActiveTab] = useState('summarize');
  const [content, setContent] = useState('');
  const [skill, setSkill] = useState('');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSummarize = async (e) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Please enter content to summarize');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await apiClient.post('/knowledge/summarize', {
        sessionId,
        content: content.trim()
      });

      if (result.success) {
        setResponse(result.data);
      } else {
        setError(result.error?.message || 'Failed to summarize');
      }
    } catch (err) {
      setError(err.error?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLearningPath = async (e) => {
    e.preventDefault();
    
    if (!skill.trim()) {
      setError('Please enter a skill or technology');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await apiClient.post('/knowledge/learning-path', {
        sessionId,
        skill: skill.trim()
      });

      if (result.success) {
        setResponse(result.data);
      } else {
        setError(result.error?.message || 'Failed to generate learning path');
      }
    } catch (err) {
      setError(err.error?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="knowledge-manager">
      <div className="feature-header">
        <h2>🧠 Knowledge Manager</h2>
        <p>Summarize content and create learning paths</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'summarize' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('summarize');
            setResponse(null);
            setError(null);
          }}
        >
          Summarize Content
        </button>
        <button
          className={`tab ${activeTab === 'learning-path' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('learning-path');
            setResponse(null);
            setError(null);
          }}
        >
          Learning Path
        </button>
      </div>

      {activeTab === 'summarize' && (
        <form onSubmit={handleSummarize} className="query-form">
          <div className="form-group">
            <label htmlFor="content">Content to Summarize:</label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste long articles, documentation, or any text you want to summarize..."
              className="content-textarea"
              rows="12"
            />
          </div>

          <button type="submit" disabled={isLoading} className="submit-button">
            {isLoading ? 'Summarizing...' : 'Summarize'}
          </button>
        </form>
      )}

      {activeTab === 'learning-path' && (
        <form onSubmit={handleLearningPath} className="query-form">
          <div className="form-group">
            <label htmlFor="skill">Skill or Technology:</label>
            <input
              id="skill"
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g., React, Machine Learning, Data Structures..."
              className="skill-input"
            />
          </div>

          <button type="submit" disabled={isLoading} className="submit-button">
            {isLoading ? 'Generating...' : 'Generate Learning Path'}
          </button>
        </form>
      )}

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {isLoading && (
        <div className="loading-indicator">
          <div className="spinner"></div>
          <p>Processing...</p>
        </div>
      )}

      {response && !isLoading && activeTab === 'summarize' && (
        <div className="response-container">
          <h3>Summary:</h3>
          <div className="summary">
            {response.summary}
          </div>

          {response.keyPoints && response.keyPoints.length > 0 && (
            <div className="key-points-section">
              <h4>Key Points:</h4>
              <ul className="key-points-list">
                {response.keyPoints.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {response && !isLoading && activeTab === 'learning-path' && (
        <div className="response-container">
          <h3>Learning Path for: {skill}</h3>
          {response.topics && response.topics.length > 0 && (
            <div className="learning-path">
              {response.topics.map((topic, index) => (
                <div key={index} className="topic-card">
                  <div className="topic-number">{topic.order}</div>
                  <div className="topic-content">
                    <h4>{topic.topic}</h4>
                    <p>{topic.description}</p>
                    {topic.prerequisites && topic.prerequisites.length > 0 && (
                      <div className="prerequisites">
                        <strong>Prerequisites:</strong> {topic.prerequisites.join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default KnowledgeManager;
