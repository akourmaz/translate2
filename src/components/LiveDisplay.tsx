'use client';

import { useRef, useEffect } from 'react';
import { TextBlock } from '@/components/TextBlock';
import { AnimatedText } from '@/components/AnimatedText';
import { OriginalText } from '@/components/OriginalText';
import type { TranscriptSegment } from '@/types';

interface DisplaySegment extends TranscriptSegment {
  original?: string;
}

interface LiveDisplayProps {
  segments: DisplaySegment[];
  interimText: string;
  fontSize: number;
  showOriginal?: boolean;
}

const MAX_VISIBLE = 5;

export function LiveDisplay({ segments, interimText, fontSize, showOriginal = false }: LiveDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new content arrives
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [segments, interimText]);

  const visibleSegments = segments.slice(-MAX_VISIBLE);

  // Calculate opacity for each segment (newest = brightest)
  const getOpacity = (index: number, total: number, hasInterim: boolean): number => {
    const isLatest = index === total - 1 && !hasInterim;
    if (isLatest) return 1;
    
    // Fade based on position from bottom
    const distFromBottom = total - 1 - index + (hasInterim ? 1 : 0);
    const opacities = [1, 0.7, 0.45, 0.25, 0.15];
    return opacities[Math.min(distFromBottom, opacities.length - 1)];
  };

  const hasContent = visibleSegments.length > 0 || interimText;

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-end min-h-screen w-full hide-scrollbar overflow-y-auto pb-24 pt-8"
    >
      {/* Empty state */}
      {!hasContent && (
        <div className="flex items-center justify-center flex-1">
          <p className="text-gray-600 text-2xl font-light">
            Press Start to begin translation...
          </p>
        </div>
      )}

      {/* Spacer to push content to bottom */}
      <div className="flex-1" />

      {/* Translated segments */}
      {visibleSegments.map((segment, index) => (
        <div key={segment.id}>
          <TextBlock
            text={segment.text}
            opacity={getOpacity(index, visibleSegments.length, !!interimText)}
            isActive={index === visibleSegments.length - 1 && !interimText}
            fontSize={fontSize}
          />
          {showOriginal && segment.original && (
            <OriginalText
              text={segment.original}
              visible={showOriginal}
            />
          )}
        </div>
      ))}

      {/* Live streaming text */}
      {interimText && (
        <div className="w-full text-center px-8 py-2">
          <p
            className="leading-relaxed font-light text-blue-200/80"
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.4 }}
          >
            <AnimatedText text={interimText} speed={40} isStreaming />
          </p>
        </div>
      )}
    </div>
  );
}
