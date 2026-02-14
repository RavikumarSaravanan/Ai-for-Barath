class PromptGenerator {
  constructor() {
    this.templates = this.initializeTemplates();
  }

  initializeTemplates() {
    return {
      conceptExplanation: {
        system: 'You are an expert educator who explains complex concepts in simple, beginner-friendly language. Use clear examples and avoid unnecessary jargon.',
        simple: (concept) => `Explain "${concept}" in simple, beginner-friendly language. Use analogies where helpful and keep it concise.`,
        stepByStep: (concept) => `Explain "${concept}" in a step-by-step manner. Break it down into clear, sequential steps that a beginner can follow. Number each step clearly.`,
        withExamples: (concept) => `Explain "${concept}" in simple terms and provide at least 2 concrete, practical examples to illustrate the concept.`
      },
      
      codeExplanation: {
        system: 'You are an expert programmer who explains code clearly and thoroughly. Focus on helping learners understand both what the code does and why it works.',
        user: (code, language) => `Explain the following ${language} code line by line. For each significant line, provide:
1. The line number
2. What the code does
3. Why it's important

Code:
\`\`\`${language}
${code}
\`\`\`

Provide your explanation in a clear, structured format.`
      },
      
      debugging: {
        system: 'You are an expert debugger who identifies issues and suggests practical fixes. Be specific and actionable in your suggestions.',
        user: (code, error, language) => `Debug this ${language} code that produces the following error:

Error: ${error}

Code:
\`\`\`${language}
${code}
\`\`\`

Provide:
1. **Diagnosis**: What is causing the error?
2. **Suggestions**: At least 2 ways to fix it (ordered by likelihood of success)
3. **Explanation**: Why did this error occur and how to prevent it in the future?`
      },
      
      codeGeneration: {
        system: 'You are an expert programmer who writes clean, well-documented code following best practices. Always include helpful comments.',
        user: (description, language) => `Generate ${language} code for the following requirement:

${description}

Requirements:
- Write syntactically correct code
- Follow ${language} best practices
- Include comments explaining key sections
- Make the code readable and maintainable

Provide only the code with comments, no additional explanation.`
      },
      
      summarization: {
        system: 'You are an expert at distilling complex information into clear, concise summaries while preserving key concepts and technical terms.',
        user: (content) => `Summarize the following content. Preserve all important technical terms and key concepts. Make it concise but comprehensive:

${content}

Provide a clear summary that captures the main ideas.`
      },
      
      learningPath: {
        system: 'You are an expert educator who creates structured learning paths. You understand prerequisite relationships and progressive skill development.',
        user: (skill, currentLevel) => `Create a structured learning path for: ${skill}
${currentLevel ? `Current level: ${currentLevel}` : 'Starting from beginner level'}

Provide at least 5 topics organized from beginner to advanced. For each topic include:
1. Order number
2. Topic name
3. Brief description (1-2 sentences)
4. Prerequisites (list of previous topics needed, if any)

Format as a clear, numbered list.`
      }
    };
  }

  generateConceptPrompt(concept, requestType) {
    const template = this.templates.conceptExplanation;
    const userMessage = template[requestType] 
      ? template[requestType](concept)
      : template.simple(concept);

    return {
      systemMessage: template.system,
      userMessage,
      temperature: 0.7,
      maxTokens: 1000
    };
  }

  generateCodeExplanationPrompt(code, language = 'unknown') {
    const template = this.templates.codeExplanation;
    
    return {
      systemMessage: template.system,
      userMessage: template.user(code, language),
      temperature: 0.5,
      maxTokens: 1500
    };
  }

  generateDebugPrompt(code, error, language = 'unknown') {
    const template = this.templates.debugging;
    
    return {
      systemMessage: template.system,
      userMessage: template.user(code, error, language),
      temperature: 0.3,
      maxTokens: 1200
    };
  }

  generateCodeGenerationPrompt(description, language) {
    const template = this.templates.codeGeneration;
    
    return {
      systemMessage: template.system,
      userMessage: template.user(description, language),
      temperature: 0.4,
      maxTokens: 1500
    };
  }

  generateSummaryPrompt(content) {
    const template = this.templates.summarization;
    
    // Truncate content if too long (approximate token limit)
    const maxContentLength = 8000; // ~2000 tokens
    const truncatedContent = content.length > maxContentLength 
      ? content.substring(0, maxContentLength) + '...'
      : content;
    
    return {
      systemMessage: template.system,
      userMessage: template.user(truncatedContent),
      temperature: 0.5,
      maxTokens: 800
    };
  }

  generateLearningPathPrompt(skill, currentLevel) {
    const template = this.templates.learningPath;
    
    return {
      systemMessage: template.system,
      userMessage: template.user(skill, currentLevel),
      temperature: 0.6,
      maxTokens: 1200
    };
  }
}

// Singleton instance
const promptGenerator = new PromptGenerator();

export default promptGenerator;
