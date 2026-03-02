'use client';

import { useState, useCallback, useRef } from 'react';
import { useAudioCapture } from '@/hooks/useAudioCapture';
import { useDeepgramSTT } from '@/hooks/useDeepgramSTT';
import { useTranslation } from '@/hooks/useTranslation';
import { LiveDisplay } from '@/components/LiveDisplay';
import { StatusIndicator } from '@/components/StatusIndicator';
import type { TranscriptSegment, TranslatedSegment, LanguageDirection, ConnectionStatus } from '@/types';

export default function Home() {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [translatedSegments, setTranslatedSegments] = useState<TranslatedSegment[]>([]);
  const [streamingText, setStreamingText] = useState<{ id: string; text: string } | null>(null);
  const [direction, setDirection] = useState<LanguageDirection>('ru-en');
  const [fontSize, setFontSize] = useState(48);
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sourceLanguage = direction === 'ru-en' ? 'ru' : 'en';
  const targetLanguage = direction === 'ru-en' ? 'en' : 'ru';
  const isRunning = useRef(false);

  // Translation callback: when a segment is fully translated
  const handleTranslated = useCallback((segment: TranslatedSegment) => {
    setTranslatedSegments((prev) => [...prev, segment]);
    setStreamingText(null);
    setStatus('listening');
  }, []);

  // Streaming update: live word-by-word translation
  const handleStreamingUpdate = useCallback((_id: string, text: string) => {
    setStreamingText({ id: _id, text });
    setStatus('translating');
  }, []);

  const translation = useTranslation({
    sourceLang: sourceLanguage,
    targetLang: targetLanguage,
    onTranslated: handleTranslated,
    onStreamingUpdate: handleStreamingUpdate,
  });

  // When Deepgram finalizes a segment, send it for translation
  const handleFinal = useCallback((segment: TranscriptSegment) => {
    setSegments((prev) => [...prev, segment]);
    translation.addSegment(segment);
  }, [translation]);

  const handleInterim = useCallback(() => {
    if (status !== 'translating') {
      setStatus('listening');
    }
  }, [status]);

  const deepgram = useDeepgramSTT({
    language: sourceLanguage,
    onFinal: handleFinal,
    onInterim: handleInterim,
  });

  const handleAudioChunk = useCallback(
    (blob: Blob) => {
      deepgram.sendAudio(blob);
    },
    [deepgram]
  );

  const audio = useAudioCapture({
    onAudioChunk: handleAudioChunk,
    timeslice: 250,
  });

  const handleStart = useCallback(async () => {
    if (isRunning.current) return;
    isRunning.current = true;

    setErrorMsg(null);
    setStatus('connecting');
    setSegments([]);
    setTranslatedSegments([]);
    setStreamingText(null);

    try {
      await deepgram.connect();
      await audio.start();
      setStatus('listening');
    } catch {
      setStatus('error');
      setErrorMsg('Failed to start. Check microphone and API keys.');
      isRunning.current = false;
    }
  }, [deepgram, audio]);

  const handleStop = useCallback(() => {
    audio.stop();
    translation.flush();
    deepgram.disconnect();
    setStatus('idle');
    isRunning.current = false;
  }, [audio, deepgram, translation]);

  const handleToggleDirection = useCallback(() => {
    if (status !== 'idle') return;
    setDirection((prev) => (prev === 'ru-en' ? 'en-ru' : 'ru-en'));
  }, [status]);

  const displayError = errorMsg || audio.error || deepgram.error;

  // Build display segments: combine translated + streaming
  const displaySegments = translatedSegments.map((s) => ({
    id: s.id,
    text: s.translated,
    isFinal: true,
    timestamp: s.timestamp,
  }));

  // Add streaming text as interim
  const displayInterim = streamingText?.text || deepgram.interimText;

  return (
    <main className="relative min-h-screen flex flex-col">
      {/* Translation display area */}
      <LiveDisplay segments={displaySegments} interimText={displayInterim} fontSize={fontSize} />

      {/* Error message */}
      {displayError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-red-900/80 text-red-100 px-6 py-3 rounded-lg text-sm max-w-md text-center">
          {displayError}
        </div>
      )}

      {/* Controls */}
      <div className="fixed bottom-6 right-6 flex items-center gap-4">
        {/* Font size */}
        <div className="flex items-center gap-1">
          {([36, 48, 64] as const).map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`w-8 h-8 rounded text-xs transition-colors ${
                fontSize === size
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-800 text-gray-500 hover:bg-gray-700'
              }`}
            >
              {size === 36 ? 'S' : size === 48 ? 'M' : 'L'}
            </button>
          ))}
        </div>

        {/* Language direction */}
        <button
          onClick={handleToggleDirection}
          disabled={status !== 'idle'}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-mono transition-colors"
        >
          {direction === 'ru-en' ? 'RU → EN' : 'EN → RU'}
        </button>

        {/* Start / Stop */}
        {status === 'idle' ? (
          <button
            onClick={handleStart}
            className="px-8 py-3 bg-green-700 hover:bg-green-600 rounded-lg text-lg font-semibold transition-colors"
          >
            ▶ Start
          </button>
        ) : (
          <button
            onClick={handleStop}
            className="px-8 py-3 bg-red-700 hover:bg-red-600 rounded-lg text-lg font-semibold transition-colors"
          >
            ■ Stop
          </button>
        )}
      </div>

      {/* Status */}
      <StatusIndicator status={status} />

      {/* Minimal branding */}
      <div className="fixed top-4 right-4 opacity-20 text-xs">
        transkrib
      </div>
    </main>
  );
}
