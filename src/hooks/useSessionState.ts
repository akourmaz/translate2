'use client';

import { useState, useEffect, useCallback } from 'react';
import type { LanguageDirection, SessionSettings } from '@/types';

const STORAGE_KEY = 'transkrib-settings';

const defaultSettings: SessionSettings = {
  direction: 'ru-en',
  fontSize: 'medium',
  showOriginal: false,
};

export function useSessionState() {
  const [settings, setSettings] = useState<SessionSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings({ ...defaultSettings, ...parsed });
      }
    } catch {
      // Ignore parse errors
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch {
        // Ignore storage errors
      }
    }
  }, [settings, isLoaded]);

  const setDirection = useCallback((direction: LanguageDirection) => {
    setSettings((prev) => ({ ...prev, direction }));
  }, []);

  const setFontSize = useCallback((fontSize: SessionSettings['fontSize']) => {
    setSettings((prev) => ({ ...prev, fontSize }));
  }, []);

  const toggleShowOriginal = useCallback(() => {
    setSettings((prev) => ({ ...prev, showOriginal: !prev.showOriginal }));
  }, []);

  const fontSizePx = settings.fontSize === 'small' ? 36 : settings.fontSize === 'medium' ? 48 : 64;

  return {
    settings,
    fontSizePx,
    setDirection,
    setFontSize,
    toggleShowOriginal,
    isLoaded,
  };
}
