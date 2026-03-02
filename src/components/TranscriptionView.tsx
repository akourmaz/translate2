'use client';

import type { TranscriptSegment } from '@/types';

interface TranscriptionViewProps {
  segments: TranscriptSegment[];
  interimText: string;
}

export function TranscriptionView({ segments, interimText }: TranscriptionViewProps) {
  // Show only last 5 segments to keep focus
  const visibleSegments = segments.slice(-5);

  return (
    <div className="flex flex-col items-center justify-end min-h-[60vh] px-8 pb-4">
      {/* Final segments */}
      {visibleSegments.map((segment, index) => {
        const isLatest = index === visibleSegments.length - 1 && !interimText;
        const opacity = isLatest ? 'opacity-100' : 
                        index === visibleSegments.length - 1 ? 'opacity-70' :
                        index === visibleSegments.length - 2 ? 'opacity-50' :
                        'opacity-30';
        
        return (
          <p
            key={segment.id}
            className={`text-center transition-opacity duration-700 ease-in-out mb-4 ${opacity}`}
            style={{ fontSize: '48px', lineHeight: 1.3 }}
          >
            {segment.text}
          </p>
        );
      })}

      {/* Interim (live) text */}
      {interimText && (
        <p
          className="text-center text-gray-400 animate-pulse mb-4"
          style={{ fontSize: '48px', lineHeight: 1.3 }}
        >
          {interimText}
        </p>
      )}
    </div>
  );
}
