class ResponseFormatter {
  formatLearningResponse(llmResponse, requestType) {
    const response = {
      explanation: llmResponse.trim()
    };

    // Extract steps if it's a step-by-step explanation
    if (requestType === 'stepByStep') {
      response.steps = this.extractSteps(llmResponse);
    }

    // Extract examples if requested
    if (requestType === 'withExamples') {
      response.examples = this.extractExamples(llmResponse);
    }

    return response;
  }

  formatCodeResponse(llmResponse, queryType) {
    const response = {};

    if (queryType === 'explain') {
      response.explanation = llmResponse.trim();
      response.lineByLine = this.extractLineByLine(llmResponse);
    } else if (queryType === 'debug') {
      const sections = this.parseDebugResponse(llmResponse);
      response.diagnosis = sections.diagnosis || llmResponse;
      response.suggestions = sections.suggestions || [];
      response.explanation = sections.explanation || '';
    } else if (queryType === 'generate') {
      const codeBlocks = this.extractCodeBlocks(llmResponse);
      response.generatedCode = codeBlocks.length > 0 ? codeBlocks[0].code : llmResponse;
      response.language = codeBlocks.length > 0 ? codeBlocks[0].language : 'text';
    }

    return response;
  }

  formatKnowledgeResponse(llmResponse, queryType) {
    if (queryType === 'summarize') {
      return {
        summary: llmResponse.trim(),
        keyPoints: this.extractKeyPoints(llmResponse)
      };
    } else if (queryType === 'learningPath') {
      return {
        topics: this.extractLearningPathTopics(llmResponse)
      };
    }

    return { content: llmResponse.trim() };
  }

  extractSteps(text) {
    const steps = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      // Match numbered steps like "1.", "Step 1:", etc.
      const match = line.match(/^(?:Step\s+)?(\d+)[.:\)]\s*(.+)/i);
      if (match) {
        steps.push(match[2].trim());
      }
    }

    return steps.length > 0 ? steps : [text];
  }

  extractExamples(text) {
    const examples = [];
    const sections = text.split(/Example\s+\d+:|Example:/i);
    
    for (let i = 1; i < sections.length; i++) {
      examples.push(sections[i].trim());
    }

    return examples.length > 0 ? examples : [text];
  }

  extractLineByLine(text) {
    const lineByLine = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      // Match patterns like "Line 1:", "1.", etc.
      const match = line.match(/^(?:Line\s+)?(\d+)[.:\)]\s*(.+)/i);
      if (match) {
        lineByLine.push({
          lineNumber: parseInt(match[1]),
          explanation: match[2].trim()
        });
      }
    }

    return lineByLine;
  }

  parseDebugResponse(text) {
    const sections = {
      diagnosis: '',
      suggestions: [],
      explanation: ''
    };

    // Extract diagnosis
    const diagnosisMatch = text.match(/(?:Diagnosis|What is causing|Root cause)[:\s]+([^\n]+(?:\n(?!Suggestion|Explanation)[^\n]+)*)/i);
    if (diagnosisMatch) {
      sections.diagnosis = diagnosisMatch[1].trim();
    }

    // Extract suggestions
    const suggestionsMatch = text.match(/Suggestions?[:\s]+([\s\S]+?)(?=Explanation|$)/i);
    if (suggestionsMatch) {
      const suggestionText = suggestionsMatch[1];
      const suggestionLines = suggestionText.split('\n').filter(line => line.trim());
      sections.suggestions = suggestionLines.map(line => line.replace(/^[\d\-\*\.]+\s*/, '').trim());
    }

    // Extract explanation
    const explanationMatch = text.match(/Explanation[:\s]+([\s\S]+)/i);
    if (explanationMatch) {
      sections.explanation = explanationMatch[1].trim();
    }

    return sections;
  }

  extractCodeBlocks(text) {
    const codeBlocks = [];
    const regex = /```(\w+)?\n([\s\S]+?)```/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      codeBlocks.push({
        language: match[1] || 'text',
        code: match[2].trim()
      });
    }

    return codeBlocks;
  }

  extractKeyPoints(text) {
    const keyPoints = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      // Match bullet points or numbered lists
      if (line.match(/^[\-\*\•]\s+/) || line.match(/^\d+[.:\)]\s+/)) {
        keyPoints.push(line.replace(/^[\-\*\•\d.:\)]+\s*/, '').trim());
      }
    }

    return keyPoints;
  }

  extractLearningPathTopics(text) {
    const topics = [];
    const lines = text.split('\n');
    let currentTopic = null;

    for (const line of lines) {
      // Match topic headers like "1. Topic Name"
      const topicMatch = line.match(/^(\d+)[.:\)]\s+(.+)/);
      if (topicMatch) {
        if (currentTopic) {
          topics.push(currentTopic);
        }
        currentTopic = {
          order: parseInt(topicMatch[1]),
          topic: topicMatch[2].trim(),
          description: '',
          prerequisites: []
        };
      } else if (currentTopic && line.trim()) {
        // Add to description or extract prerequisites
        if (line.match(/prerequisite/i)) {
          const prereqs = line.split(/[,;]/).map(p => p.replace(/prerequisite/i, '').trim()).filter(p => p);
          currentTopic.prerequisites.push(...prereqs);
        } else {
          currentTopic.description += (currentTopic.description ? ' ' : '') + line.trim();
        }
      }
    }

    if (currentTopic) {
      topics.push(currentTopic);
    }

    return topics.length > 0 ? topics : [{
      order: 1,
      topic: 'Learning Path',
      description: text.trim(),
      prerequisites: []
    }];
  }

  parseStructuredResponse(text) {
    try {
      return JSON.parse(text);
    } catch (e) {
      return { content: text };
    }
  }
}

// Singleton instance
const responseFormatter = new ResponseFormatter();

export default responseFormatter;
