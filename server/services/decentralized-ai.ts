/**
 * Decentralized AI Service for Santums
 * Supports local AI models and decentralized AI networks as alternatives to centralized APIs
 */

interface AIResponse {
  content: string;
  model: string;
  isDecentralized: boolean;
}

export class DecentralizedAIService {
  private isLocalModelAvailable: boolean = false;
  private useOpenAI: boolean = true;

  constructor() {
    // Check if local AI model is available
    this.checkLocalModel();
  }

  private async checkLocalModel(): Promise<void> {
    // Check if Ollama or similar local AI service is running
    try {
      const response = await fetch('http://localhost:11434/api/tags');
      if (response.ok) {
        this.isLocalModelAvailable = true;
        this.useOpenAI = false;
        console.log('Local AI model detected - using decentralized inference');
      }
    } catch (error) {
      console.log('No local AI model found - using OpenAI API');
    }
  }

  async getChatResponse(message: string): Promise<AIResponse> {
    // Try local/decentralized AI first
    if (this.isLocalModelAvailable) {
      return await this.getLocalAIResponse(message);
    }

    // Fallback to OpenAI
    return await this.getOpenAIResponse(message);
  }

  private async getLocalAIResponse(message: string): Promise<AIResponse> {
    try {
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama2', // or any local model
          prompt: `You are a helpful AI assistant in Santums, a decentralized chat platform that rewards users with tokens. Be informative and engaging.\n\nUser: ${message}\nAssistant:`,
          stream: false
        })
      });

      if (response.ok) {
        const data = await response.json();
        return {
          content: data.response,
          model: 'local-llama2',
          isDecentralized: true
        };
      }
    } catch (error) {
      console.error('Local AI model failed:', error);
    }

    // Fallback to OpenAI if local fails
    return await this.getOpenAIResponse(message);
  }

  private async getOpenAIResponse(message: string): Promise<AIResponse> {
    const { getChatbotResponse } = await import('./openai.js');
    
    try {
      const content = await getChatbotResponse(message);
      return {
        content,
        model: 'gpt-4o',
        isDecentralized: false
      };
    } catch (error: any) {
      throw new Error(`AI service unavailable: ${error.message}`);
    }
  }

  getServiceStatus(): {
    localAI: boolean;
    openAI: boolean;
    preferredMode: 'decentralized' | 'centralized';
  } {
    return {
      localAI: this.isLocalModelAvailable,
      openAI: !!process.env.OPENAI_API_KEY,
      preferredMode: this.isLocalModelAvailable ? 'decentralized' : 'centralized'
    };
  }
}

export const decentralizedAI = new DecentralizedAIService();