'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { LanguageDirection, ConnectionStatus, SessionSettings } from '@/types';

interface ControlPanelProps {
  status: ConnectionStatus;
  direction: LanguageDirection;
  fontSize: SessionSettings['fontSize'];
  showOriginal: boolean;
  onStart: () => void;
  onStop: () => void;
  onToggleDirection: () => void;
  onFontSizeChange: (size: SessionSettings['fontSize']) => void;
  onToggleOriginal: () => void;
}

export function ControlPanel({
  status,
  direction,
  fontSize,
  showOriginal,
  onStart,
  onStop,
  onToggleDirection,
  onFontSizeChange,
  onToggleOriginal,
}: ControlPanelProps) {
  const [visible, setVisible] = useState(true);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetHideTimer = useCallback(() => {
    setVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (status !== 'idle') {
        setVisible(false);
      }
    }, 5000);
  }, [status]);

  // Show on mouse move / touch
  useEffect(() => {
    const handleActivity = () => resetHideTimer();

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('touchstart', handleActivity);
    window.addEventListener('keydown', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [resetHideTimer]);

  // Always visible when idle
  useEffect(() => {
    if (status === 'idle') {
      setVisible(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    } else {
      resetHideTimer();
    }
  }, [status, resetHideTimer]);

  const isIdle = status === 'idle';
  const fontSizes: SessionSettings['fontSize'][] = ['small', 'medium', 'large'];
  const fontLabels = { small: 'S', medium: 'M', large: 'L' };

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 flex items-center justify-between px-6 py-4 bg-gradient-to-t from-black/80 to-transparent transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      {/* Left side: settings */}
      <div className="flex items-center gap-3">
        {/* Font size */}
        <div className="flex items-center gap-1">
          {fontSizes.map((size) => (
            <button
              key={size}
              onClick={() => onFontSizeChange(size)}
              className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                fontSize === size
                  ? 'bg-white/20 text-white'
                  : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300'
              }`}
            >
              {fontLabels[size]}
            </button>
          ))}
        </div>

        {/* Show original toggle */}
        <button
          onClick={onToggleOriginal}
          className={`px-3 py-1.5 rounded text-xs transition-colors ${
            showOriginal
              ? 'bg-white/20 text-white'
              : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-gray-300'
          }`}
        >
          Original
        </button>
      </div>

      {/* Right side: main controls */}
      <div className="flex items-center gap-3">
        {/* Language direction */}
        <button
          onClick={onToggleDirection}
          disabled={!isIdle}
          className="px-4 py-2 bg-white/10 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-sm font-mono transition-colors"
        >
          {direction === 'ru-en' ? 'RU → EN' : 'EN → RU'}
        </button>

        {/* Start / Stop */}
        {isIdle ? (
          <button
            onClick={onStart}
            className="px-8 py-2.5 bg-green-600 hover:bg-green-500 rounded-lg text-base font-semibold transition-colors shadow-lg shadow-green-900/30"
          >
            ▶ Start
          </button>
        ) : (
          <button
            onClick={onStop}
            className="px-8 py-2.5 bg-red-600 hover:bg-red-500 rounded-lg text-base font-semibold transition-colors shadow-lg shadow-red-900/30"
          >
            ■ Stop
          </button>
        )}
      </div>
    </div>
  );
}
