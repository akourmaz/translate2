'use client';

import { useWordReveal } from '@/hooks/useWordReveal';

interface AnimatedTextProps {
  text: string;
  className?: string;
  speed?: number;
  isStreaming?: boolean;
}

export function AnimatedText({ text, className = '', speed = 50, isStreaming = false }: AnimatedTextProps) {
  const { visibleText, isRevealing } = useWordReveal({
    text,
    speed,
    enabled: true,
  });

  return (
    <span className={className}>
      {visibleText}
      {(isRevealing || isStreaming) && (
        <span className="inline-block w-[3px] h-[0.8em] bg-white/60 ml-1 animate-pulse align-middle" />
      )}
    </span>
  );
}
