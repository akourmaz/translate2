'use client';

interface TextBlockProps {
  text: string;
  opacity: number;
  isActive: boolean;
  fontSize: number;
}

export function TextBlock({ text, opacity, isActive, fontSize }: TextBlockProps) {
  return (
    <div
      className="w-full text-center transition-all duration-700 ease-in-out px-8 py-2"
      style={{
        opacity,
        transform: isActive ? 'scale(1)' : 'scale(0.95)',
        filter: isActive ? 'none' : `blur(${(1 - opacity) * 2}px)`,
      }}
    >
      <p
        className="leading-relaxed font-light"
        style={{ fontSize: `${fontSize}px`, lineHeight: 1.4 }}
      >
        {text}
      </p>
    </div>
  );
}
