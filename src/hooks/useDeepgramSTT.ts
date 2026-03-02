'use client';

import { useState, useRef, useCallback } from 'react';
import type { DeepgramResponse, TranscriptSegment, SourceLanguage } from '@/types';

interface UseDeepgramSTTOptions {
  language: SourceLanguage;
  onInterim?: (text: string) => void;
  onFinal?: (segment: TranscriptSegment) => void;
}

interface UseDeepgramSTTReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  sendAudio: (blob: Blob) => void;
  isConnected: boolean;
  interimText: string;
  error: string | null;
}

let segmentCounter = 0;

export function useDeepgramSTT({
  language,
  onInterim,
  onFinal,
}: UseDeepgramSTTOptions): UseDeepgramSTTReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const keepAliveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const disconnect = useCallback(() => {
    if (keepAliveRef.current) {
      clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        // Send close message to Deepgram
        wsRef.current.send(JSON.stringify({ type: 'CloseStream' }));
      }
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setInterimText('');
  }, []);

  const connect = useCallback(async () => {
    setError(null);

    try {
      // Fetch Deepgram API key from our server
      const tokenResponse = await fetch('/api/deepgram-token');
      if (!tokenResponse.ok) {
        throw new Error('Failed to get Deepgram token');
      }
      const { key } = await tokenResponse.json();

      // Build WebSocket URL with parameters
      const params = new URLSearchParams({
        model: 'nova-2',
        language: language,
        smart_format: 'true',
        interim_results: 'true',
        endpointing: '300',
        vad_events: 'true',
        encoding: 'opus',
        sample_rate: '48000',
      });

      const wsUrl = `wss://api.deepgram.com/v1/listen?${params.toString()}`;

      const ws = new WebSocket(wsUrl, ['token', key]);

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);

        // Keep-alive: send empty buffer every 8 seconds
        keepAliveRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(new Uint8Array(0));
          }
        }, 8000);
      };

      ws.onmessage = (event) => {
        try {
          const data: DeepgramResponse = JSON.parse(event.data);

          if (data.type === 'Results') {
            const transcript = data.channel?.alternatives?.[0]?.transcript;

            if (!transcript) return;

            if (data.is_final) {
              setInterimText('');
              const segment: TranscriptSegment = {
                id: `seg-${++segmentCounter}`,
                text: transcript,
                isFinal: true,
                timestamp: Date.now(),
              };
              onFinal?.(segment);
            } else {
              setInterimText(transcript);
              onInterim?.(transcript);
            }
          }
        } catch {
          // Ignore non-JSON messages (e.g., metadata)
        }
      };

      ws.onerror = () => {
        setError('WebSocket connection error');
        setIsConnected(false);
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        if (event.code !== 1000 && event.code !== 1001) {
          setError(`Connection closed: ${event.reason || 'Unknown reason'}`);
        }
      };

      wsRef.current = ws;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to Deepgram');
      setIsConnected(false);
    }
  }, [language, onInterim, onFinal]);

  const sendAudio = useCallback((blob: Blob) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      blob.arrayBuffer().then((buffer) => {
        wsRef.current?.send(buffer);
      });
    }
  }, []);

  return { connect, disconnect, sendAudio, isConnected, interimText, error };
}
