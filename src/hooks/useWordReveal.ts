'use client';

import { useState, useEffect, useRef } from 'react';

interface UseWordRevealOptions {
  text: string;
  speed?: number; // ms per word
  enabled?: boolean;
}

interface UseWordRevealReturn {
  visibleText: string;
  isRevealing: boolean;
  revealedWords: number;
  totalWords: number;
}

export function useWordReveal({
  text,
  speed = 60,
  enabled = true,
}: UseWordRevealOptions): UseWordRevealReturn {
  const [revealedWords, setRevealedWords] = useState(0);
  const prevTextRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const words = text.split(/\s+/).filter(Boolean);
  const totalWords = words.length;

  useEffect(() => {
    if (!enabled) {
      setRevealedWords(totalWords);
      return;
    }

    // If text changed, figure out how many words are new
    if (text !== prevTextRef.current) {
      const prevWords = prevTextRef.current.split(/\s+/).filter(Boolean);
      
      // Find common prefix length
      let commonPrefix = 0;
      for (let i = 0; i < Math.min(prevWords.length, words.length); i++) {
        if (prevWords[i] === words[i]) {
          commonPrefix++;
        } else {
          break;
        }
      }

      // Keep already revealed words visible, start revealing new ones
      setRevealedWords(Math.min(commonPrefix, revealedWords));
      prevTextRef.current = text;
    }

    // Start revealing
    if (revealedWords < totalWords) {
      timerRef.current = setInterval(() => {
        setRevealedWords((prev) => {
          if (prev >= totalWords) {
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [text, totalWords, speed, enabled, words, revealedWords]);

  const visibleText = words.slice(0, revealedWords).join(' ');
  const isRevealing = revealedWords < totalWords;

  return { visibleText, isRevealing, revealedWords, totalWords };
}
