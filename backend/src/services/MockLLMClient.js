// Mock LLM Client for demo/testing without API calls
class MockLLMClient {
  constructor() {
    this.responses = {
      concept: {
        simple: (concept) => `${concept} is a fundamental concept in computer science. It involves organizing and processing data in a specific way to achieve efficient results. Think of it like organizing books in a library - you want to arrange them so you can find what you need quickly.`,
        stepByStep: (concept) => `Understanding ${concept}:

Step 1: Start with the basics
First, understand that ${concept} is a way to solve problems systematically.

Step 2: Learn the core principles
The main idea is to break down complex problems into smaller, manageable parts.

Step 3: Practice with examples
Try implementing simple examples to see how it works in practice.

Step 4: Apply to real problems
Once you understand the basics, apply ${concept} to solve real-world challenges.`,
        withExamples: (concept) => `${concept} is an important concept. Here are some examples:

Example 1: Basic Implementation
Imagine you have a list of numbers [5, 2, 8, 1, 9]. Using ${concept}, you would process them systematically to achieve your goal.

Example 2: Real-world Application
In a real application, ${concept} helps you manage data efficiently. For instance, when building a search feature, ${concept} ensures fast and accurate results.`
      },
      
      codeExplanation: (code, language) => `This ${language} code performs the following operations:

Line 1: Declares variables and initializes the program
Line 2: Sets up the main logic flow
Line 3: Processes the input data
Line 4: Performs calculations or transformations
Line 5: Returns or outputs the result

The code follows ${language} best practices and is structured for readability and maintainability.`,
      
      debugging: (code, error) => `**Diagnosis:**
The error "${error}" typically occurs when there's a mismatch between expected and actual data types or when a variable is accessed before initialization.

**Suggestions:**
1. Check if all variables are properly declared before use
2. Verify that function parameters match the expected types
3. Add error handling with try-catch blocks
4. Use console.log() to debug variable values at different points

**Explanation:**
This error happens because the code is trying to perform an operation on undefined or null values. Always validate your inputs and ensure proper initialization.`,
      
      codeGeneration: (description, language) => `// ${description}
// Generated ${language} code

function solution() {
  // Initialize variables
  let result = null;
  
  // Main logic
  try {
    // Process the requirement
    result = processData();
    
    // Return the result
    return result;
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}

// Helper function
function processData() {
  // Implementation details
  return "Processed data";
}

// Export or use the function
solution();`,
      
      summarization: (content) => {
        const words = content.split(' ').slice(0, 50).join(' ');
        return `**Summary:**
${words}...

**Key Points:**
- Main concept discussed in the content
- Important technical details highlighted
- Practical applications mentioned
- Best practices and recommendations included`;
      },
      
      learningPath: (skill) => `**Learning Path for ${skill}:**

1. **Fundamentals**
   - Understand the basic concepts and terminology
   - Learn the core principles and why ${skill} is important
   - Prerequisites: Basic programming knowledge

2. **Getting Started**
   - Set up your development environment
   - Write your first ${skill} program
   - Prerequisites: Fundamentals

3. **Intermediate Concepts**
   - Explore advanced features and patterns
   - Learn best practices and common pitfalls
   - Prerequisites: Getting Started

4. **Practical Projects**
   - Build real-world applications
   - Apply ${skill} to solve actual problems
   - Prerequisites: Intermediate Concepts

5. **Advanced Topics**
   - Master complex scenarios and optimizations
   - Learn about scalability and performance
   - Prerequisites: Practical Projects

6. **Professional Development**
   - Contribute to open source projects
   - Stay updated with latest trends
   - Prerequisites: Advanced Topics`
    };
  }

  async sendRequest(request) {
    // Simulate API delay
    await this.sleep(800 + Math.random() * 700);

    const { systemMessage, userMessage } = request;
    
    // Determine response type based on system message
    let content = '';
    
    if (systemMessage.includes('educator')) {
      // Learning assistant request
      const conceptMatch = userMessage.match(/Explain "(.+?)"/);
      const concept = conceptMatch ? conceptMatch[1] : 'this concept';
      
      if (userMessage.includes('step-by-step')) {
        content = this.responses.concept.stepByStep(concept);
      } else if (userMessage.includes('examples')) {
        content = this.responses.concept.withExamples(concept);
      } else {
        content = this.responses.concept.simple(concept);
      }
    } else if (systemMessage.includes('programmer') && userMessage.includes('Explain the following')) {
      // Code explanation
      const langMatch = userMessage.match(/following (\w+) code/);
      const language = langMatch ? langMatch[1] : 'code';
      const codeMatch = userMessage.match(/```[\w]*\n([\s\S]+?)```/);
      const code = codeMatch ? codeMatch[1] : 'code snippet';
      content = this.responses.codeExplanation(code, language);
    } else if (systemMessage.includes('debugger')) {
      // Debugging
      const errorMatch = userMessage.match(/Error: (.+)/);
      const error = errorMatch ? errorMatch[1] : 'unknown error';
      const codeMatch = userMessage.match(/```[\w]*\n([\s\S]+?)```/);
      const code = codeMatch ? codeMatch[1] : 'code snippet';
      content = this.responses.debugging(code, error);
    } else if (systemMessage.includes('Generate')) {
      // Code generation
      const descMatch = userMessage.match(/requirement:\n\n(.+?)\n/);
      const description = descMatch ? descMatch[1] : 'the specified functionality';
      const langMatch = userMessage.match(/Generate (\w+) code/);
      const language = langMatch ? langMatch[1] : 'JavaScript';
      content = this.responses.codeGeneration(description, language);
    } else if (systemMessage.includes('distilling')) {
      // Summarization
      const contentMatch = userMessage.match(/content\. .+:\n\n([\s\S]+)/);
      const textContent = contentMatch ? contentMatch[1] : userMessage;
      content = this.responses.summarization(textContent);
    } else if (systemMessage.includes('learning paths')) {
      // Learning path
      const skillMatch = userMessage.match(/learning path for: (.+)/);
      const skill = skillMatch ? skillMatch[1].split('\n')[0] : 'this skill';
      content = this.responses.learningPath(skill);
    } else {
      content = 'This is a demo response. The actual AI would provide detailed, contextual answers based on your query.';
    }

    return {
      content,
      tokensUsed: Math.floor(content.length / 4), // Approximate token count
      finishReason: 'stop'
    };
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  validateAPIKey() {
    return true; // Always valid in demo mode
  }
}

// Singleton instance
const mockLLMClient = new MockLLMClient();

export default mockLLMClient;
