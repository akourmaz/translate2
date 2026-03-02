'use client';

import type { ConnectionStatus } from '@/types';

interface StatusIndicatorProps {
  status: ConnectionStatus;
}

const statusConfig: Record<ConnectionStatus, { label: string; color: string; pulse: boolean }> = {
  idle: { label: 'Ready', color: 'bg-gray-500', pulse: false },
  connecting: { label: 'Connecting...', color: 'bg-yellow-500', pulse: true },
  listening: { label: 'Listening...', color: 'bg-red-500', pulse: true },
  translating: { label: 'Translating...', color: 'bg-blue-500', pulse: true },
  error: { label: 'Error', color: 'bg-red-700', pulse: false },
};

export function StatusIndicator({ status }: StatusIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className="fixed bottom-6 left-6 flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity duration-300">
      <span className="relative flex h-3 w-3">
        {config.pulse && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.color} opacity-75`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full h-3 w-3 ${config.color}`}
        />
      </span>
      <span className="text-sm text-gray-400">{config.label}</span>
    </div>
  );
}
