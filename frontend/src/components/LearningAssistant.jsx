import React, { useState } from 'react';
import apiClient from '../utils/apiClient';
import '../styles/LearningAssistant.css';

function LearningAssistant({ sessionId }) {
  const [concept, setConcept] = useState('');
  const [requestType, setRequestType] = useState('simple');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!concept.trim()) {
      setError('Please enter a concept to learn');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await apiClient.post('/learning/explain', {
        sessionId,
        concept: concept.trim(),
        requestType
      });

      if (result.success) {
        setResponse(result.data);
      } else {
        setError(result.error?.message || 'Failed to get explanation');
      }
    } catch (err) {
      setError(err.error?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="learning-assistant">
      <div className="feature-header">
        <h2>📘 Learning Assistant</h2>
        <p>Get simplified explanations of complex concepts</p>
      </div>

      <form onSubmit={handleSubmit} className="query-form">
        <div className="form-group">
          <label htmlFor="concept">What would you like to learn?</label>
          <input
            id="concept"
            type="text"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="e.g., Machine Learning, Recursion, Binary Search..."
            className="concept-input"
          />
        </div>

        <div className="form-group">
          <label>Explanation Type:</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="simple"
                checked={requestType === 'simple'}
                onChange={(e) => setRequestType(e.target.value)}
              />
              Simple Explanation
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="stepByStep"
                checked={requestType === 'stepByStep'}
                onChange={(e) => setRequestType(e.target.value)}
              />
              Step-by-Step
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="withExamples"
                checked={requestType === 'withExamples'}
                onChange={(e) => setRequestType(e.target.value)}
              />
              With Examples
            </label>
          </div>
        </div>

        <button type="submit" disabled={isLoading} className="submit-button">
          {isLoading ? 'Learning...' : 'Explain Concept'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {isLoading && (
        <div className="loading-indicator">
          <div className="spinner"></div>
          <p>Getting explanation...</p>
        </div>
      )}

      {response && !isLoading && (
        <div className="response-container">
          <h3>Explanation:</h3>
          <div className="explanation">
            {response.explanation}
          </div>

          {response.steps && response.steps.length > 0 && (
            <div className="steps-section">
              <h4>Steps:</h4>
              <ol className="steps-list">
                {response.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {response.examples && response.examples.length > 0 && (
            <div className="examples-section">
              <h4>Examples:</h4>
              {response.examples.map((example, index) => (
                <div key={index} className="example">
                  <strong>Example {index + 1}:</strong>
                  <p>{example}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LearningAssistant;
