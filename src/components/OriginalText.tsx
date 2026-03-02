'use client';

interface OriginalTextProps {
  text: string;
  visible: boolean;
}

export function OriginalText({ text, visible }: OriginalTextProps) {
  if (!visible || !text) return null;

  return (
    <p className="text-center text-sm text-gray-500/50 mt-1 px-8 italic font-light leading-relaxed max-w-4xl mx-auto">
      {text}
    </p>
  );
}
