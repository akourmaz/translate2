// Types for Deepgram WebSocket responses and app state

export interface DeepgramWord {
  word: string;
  start: number;
  end: number;
  confidence: number;
  punctuated_word?: string;
}

export interface DeepgramAlternative {
  transcript: string;
  confidence: number;
  words: DeepgramWord[];
}

export interface DeepgramChannel {
  alternatives: DeepgramAlternative[];
}

export interface DeepgramResponse {
  type: string;
  channel_index: number[];
  duration: number;
  start: number;
  is_final: boolean;
  speech_final: boolean;
  channel: DeepgramChannel;
  metadata?: {
    request_id: string;
    model_info: {
      name: string;
      version: string;
    };
  };
}

export interface TranscriptSegment {
  id: string;
  text: string;
  isFinal: boolean;
  timestamp: number;
}

export interface TranslatedSegment {
  id: string;
  original: string;
  translated: string;
  isStreaming: boolean;
  timestamp: number;
}

export type LanguageDirection = 'ru-en' | 'en-ru';

export type SourceLanguage = 'ru' | 'en';
export type TargetLanguage = 'ru' | 'en';

export interface SessionSettings {
  direction: LanguageDirection;
  fontSize: 'small' | 'medium' | 'large';
  showOriginal: boolean;
}

export type ConnectionStatus = 'idle' | 'connecting' | 'listening' | 'translating' | 'error';
