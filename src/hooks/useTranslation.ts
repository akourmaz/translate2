'use client';

import { useState, useRef, useCallback } from 'react';
import type { TranscriptSegment, TranslatedSegment, SourceLanguage, TargetLanguage } from '@/types';

interface UseTranslationOptions {
  sourceLang: SourceLanguage;
  targetLang: TargetLanguage;
  onTranslated?: (segment: TranslatedSegment) => void;
  onStreamingUpdate?: (id: string, text: string) => void;
  bufferTimeout?: number; // ms to wait before sending for translation
}

interface UseTranslationReturn {
  addSegment: (segment: TranscriptSegment) => void;
  isTranslating: boolean;
  flush: () => void;
}

let translationCounter = 0;

export function useTranslation({
  sourceLang,
  targetLang,
  onTranslated,
  onStreamingUpdate,
  bufferTimeout = 2000,
}: UseTranslationOptions): UseTranslationReturn {
  const [isTranslating, setIsTranslating] = useState(false);
  const bufferRef = useRef<TranscriptSegment[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queueRef = useRef<string[]>([]);
  const processingRef = useRef(false);

  const processTranslation = useCallback(
    async (text: string) => {
      const id = `trans-${++translationCounter}`;

      setIsTranslating(true);

      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, sourceLang, targetLang }),
        });

        if (!response.ok) {
          throw new Error(`Translation failed: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body');

        const decoder = new TextDecoder();
        let fullTranslation = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  fullTranslation += parsed.text;
                  onStreamingUpdate?.(id, fullTranslation);
                }
              } catch {
                // Skip malformed JSON
              }
            }
          }
        }

        if (fullTranslation) {
          onTranslated?.({
            id,
            original: text,
            translated: fullTranslation,
            isStreaming: false,
            timestamp: Date.now(),
          });
        }
      } catch (err) {
        console.error('Translation error:', err);
      } finally {
        setIsTranslating(false);
      }
    },
    [sourceLang, targetLang, onTranslated, onStreamingUpdate]
  );

  const processQueue = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    while (queueRef.current.length > 0) {
      const text = queueRef.current.shift()!;
      await processTranslation(text);
    }

    processingRef.current = false;
  }, [processTranslation]);

  const flushBuffer = useCallback(() => {
    if (bufferRef.current.length === 0) return;

    const text = bufferRef.current.map((s) => s.text).join(' ');
    bufferRef.current = [];

    if (text.trim()) {
      queueRef.current.push(text.trim());
      processQueue();
    }
  }, [processQueue]);

  const addSegment = useCallback(
    (segment: TranscriptSegment) => {
      bufferRef.current.push(segment);

      // Reset timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Check if we have enough text (sentence ending or 3+ segments)
      const combinedText = bufferRef.current.map((s) => s.text).join(' ');
      const hasSentenceEnd = /[.!?。]$/.test(combinedText.trim());
      const hasEnoughSegments = bufferRef.current.length >= 3;

      if (hasSentenceEnd || hasEnoughSegments) {
        flushBuffer();
      } else {
        // Wait for more text or timeout
        timerRef.current = setTimeout(flushBuffer, bufferTimeout);
      }
    },
    [flushBuffer, bufferTimeout]
  );

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    flushBuffer();
  }, [flushBuffer]);

  return { addSegment, isTranslating, flush };
}
