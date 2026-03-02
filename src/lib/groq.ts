import Groq from 'groq-sdk';

let groqClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (!groqClient) {
    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groqClient;
}

export const TRANSLATION_MODEL = 'llama-3.3-70b-versatile';
export const FALLBACK_MODEL = 'llama-3.1-8b-instant';
