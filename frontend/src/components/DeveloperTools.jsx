import React, { useState } from 'react';
import apiClient from '../utils/apiClient';
import '../styles/DeveloperTools.css';

function DeveloperTools({ sessionId }) {
  const [queryType, setQueryType] = useState('explain');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [errorMessage, setErrorMessage] = useState('');
  const [description, setDescription] = useState('');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (queryType !== 'generate' && !code.trim()) {
      setError('Please enter some code');
      return;
    }

    if (queryType === 'generate' && !description.trim()) {
      setError('Please describe what code you want to generate');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      let endpoint = '';
      let payload = { sessionId };

      if (queryType === 'explain') {
        endpoint = '/developer/explain-code';
        payload = { ...payload, code: code.trim(), language };
      } else if (queryType === 'debug') {
        endpoint = '/developer/debug';
        payload = { ...payload, code: code.trim(), errorMessage: errorMessage.trim(), language };
      } else if (queryType === 'generate') {
        endpoint = '/developer/generate-code';
        payload = { ...payload, description: description.trim(), language };
      }

      const result = await apiClient.post(endpoint, payload);

      if (result.success) {
        setResponse(result.data);
      } else {
        setError(result.error?.message || 'Failed to process request');
      }
    } catch (err) {
      setError(err.error?.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="developer-tools">
      <div className="feature-header">
        <h2>👨‍💻 Developer Tools</h2>
        <p>Code explanation, debugging, and generation</p>
      </div>

      <form onSubmit={handleSubmit} className="query-form">
        <div className="form-group">
          <label>What would you like to do?</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="explain"
                checked={queryType === 'explain'}
                onChange={(e) => setQueryType(e.target.value)}
              />
              Explain Code
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="debug"
                checked={queryType === 'debug'}
                onChange={(e) => setQueryType(e.target.value)}
              />
              Debug Error
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="generate"
                checked={queryType === 'generate'}
                onChange={(e) => setQueryType(e.target.value)}
              />
              Generate Code
            </label>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="language">Programming Language:</label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="language-select"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="sql">SQL</option>
          </select>
        </div>

        {queryType === 'generate' ? (
          <div className="form-group">
            <label htmlFor="description">Describe the code you want:</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Create a function that sorts an array of numbers..."
              className="code-textarea"
              rows="4"
            />
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="code">Your Code:</label>
            <textarea
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              className="code-textarea"
              rows="10"
            />
          </div>
        )}

        {queryType === 'debug' && (
          <div className="form-group">
            <label htmlFor="errorMessage">Error Message:</label>
            <textarea
              id="errorMessage"
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              placeholder="Paste the error message here..."
              className="error-textarea"
              rows="3"
            />
          </div>
        )}

        <button type="submit" disabled={isLoading} className="submit-button">
          {isLoading ? 'Processing...' : 
           queryType === 'explain' ? 'Explain Code' :
           queryType === 'debug' ? 'Debug Code' : 'Generate Code'}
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
          <p>Processing your request...</p>
        </div>
      )}

      {response && !isLoading && (
        <div className="response-container">
          {response.explanation && (
            <div className="explanation-section">
              <h3>Explanation:</h3>
              <pre className="code-block">{response.explanation}</pre>
            </div>
          )}

          {response.diagnosis && (
            <div className="diagnosis-section">
              <h3>Diagnosis:</h3>
              <p>{response.diagnosis}</p>
              
              {response.suggestions && response.suggestions.length > 0 && (
                <>
                  <h4>Suggested Fixes:</h4>
                  <ol className="suggestions-list">
                    {response.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          )}

          {response.generatedCode && (
            <div className="generated-code-section">
              <h3>Generated Code:</h3>
              <pre className="code-block">{response.generatedCode}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DeveloperTools;
