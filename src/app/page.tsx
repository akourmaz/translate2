'use client';

import { useState, useCallback, useRef } from 'react';
import { useAudioCapture } from '@/hooks/useAudioCapture';
import { useDeepgramSTT } from '@/hooks/useDeepgramSTT';
import { useTranslation } from '@/hooks/useTranslation';
import { LiveDisplay } from '@/components/LiveDisplay';
import { ControlPanel } from '@/components/ControlPanel';
import { StatusIndicator } from '@/components/StatusIndicator';
import { useSessionState } from '@/hooks/useSessionState';
import type { TranscriptSegment, TranslatedSegment, ConnectionStatus } from '@/types';

export default function Home() {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [translatedSegments, setTranslatedSegments] = useState<TranslatedSegment[]>([]);
  const [streamingText, setStreamingText] = useState<{ id: string; text: string } | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { settings, fontSizePx, setDirection, setFontSize, toggleShowOriginal } = useSessionState();
  const sourceLanguage = settings.direction === 'ru-en' ? 'ru' as const : 'en' as const;
  const targetLanguage = settings.direction === 'ru-en' ? 'en' as const : 'ru' as const;
  const isRunning = useRef(false);

  const handleTranslated = useCallback((segment: TranslatedSegment) => {
    setTranslatedSegments((prev) => [...prev, segment]);
    setStreamingText(null);
    setStatus('listening');
  }, []);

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
    setDirection(settings.direction === 'ru-en' ? 'en-ru' : 'ru-en');
  }, [status, settings.direction, setDirection]);

  const displayError = errorMsg || audio.error || deepgram.error;

  // Build display segments with originals for optional display
  const displaySegments = translatedSegments.map((s) => ({
    id: s.id,
    text: s.translated,
    original: s.original,
    isFinal: true,
    timestamp: s.timestamp,
  }));

  const displayInterim = streamingText?.text || deepgram.interimText;

  return (
    <main className="relative min-h-screen flex flex-col">
      <LiveDisplay
        segments={displaySegments}
        interimText={displayInterim}
        fontSize={fontSizePx}
        showOriginal={settings.showOriginal}
      />

      {displayError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-red-900/80 text-red-100 px-6 py-3 rounded-lg text-sm max-w-md text-center z-50">
          {displayError}
        </div>
      )}

      <ControlPanel
        status={status}
        direction={settings.direction}
        fontSize={settings.fontSize}
        showOriginal={settings.showOriginal}
        onStart={handleStart}
        onStop={handleStop}
        onToggleDirection={handleToggleDirection}
        onFontSizeChange={setFontSize}
        onToggleOriginal={toggleShowOriginal}
      />

      <StatusIndicator status={status} />
    </main>
  );
}
