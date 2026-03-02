'use client';

import { useState, useCallback, useRef } from 'react';
import { useAudioCapture } from '@/hooks/useAudioCapture';
import { useDeepgramSTT } from '@/hooks/useDeepgramSTT';
import { TranscriptionView } from '@/components/TranscriptionView';
import { StatusIndicator } from '@/components/StatusIndicator';
import type { TranscriptSegment, LanguageDirection, ConnectionStatus } from '@/types';

export default function Home() {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [direction, setDirection] = useState<LanguageDirection>('ru-en');
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sourceLanguage = direction === 'ru-en' ? 'ru' : 'en';
  const isRunning = useRef(false);

  const handleFinal = useCallback((segment: TranscriptSegment) => {
    setSegments((prev) => [...prev, segment]);
  }, []);

  const handleInterim = useCallback(() => {
    setStatus('listening');
  }, []);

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
    deepgram.disconnect();
    setStatus('idle');
    isRunning.current = false;
  }, [audio, deepgram]);

  const handleToggleDirection = useCallback(() => {
    if (status !== 'idle') return;
    setDirection((prev) => (prev === 'ru-en' ? 'en-ru' : 'ru-en'));
  }, [status]);

  const displayError = errorMsg || audio.error || deepgram.error;

  return (
    <main className="relative min-h-screen flex flex-col">
      {/* Translation display area */}
      <div className="flex-1 flex items-end justify-center">
        <TranscriptionView segments={segments} interimText={deepgram.interimText} />
      </div>

      {/* Error message */}
      {displayError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-red-900/80 text-red-100 px-6 py-3 rounded-lg text-sm max-w-md text-center">
          {displayError}
        </div>
      )}

      {/* Controls */}
      <div className="fixed bottom-6 right-6 flex items-center gap-4">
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
