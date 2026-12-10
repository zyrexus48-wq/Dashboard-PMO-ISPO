import React from 'react';
import { AlertTriangle, CheckCircle2, CircleDashed, Clock } from 'lucide-react';

interface StatusIndicatorProps {
  status: string;
  compact?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, compact = false }) => {
  const normalized = status.toUpperCase();

  if (normalized === 'CLOSED') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono font-semibold text-emerald-700 dark:text-emerald-400 ${
          compact ? 'text-xs' : 'text-xs'
        }`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>CLOSED</span>
      </span>
    );
  }

  if (normalized === 'OGP') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono font-semibold text-sky-700 dark:text-sky-400 ${
          compact ? 'text-xs' : 'text-xs'
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>OGP</span>
      </span>
    );
  }

  if (normalized === 'REVISION') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono font-semibold text-amber-700 dark:text-amber-400 ${
          compact ? 'text-xs' : 'text-xs'
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>REVISION</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-semibold text-rose-700 dark:text-rose-400 ${
        compact ? 'text-xs' : 'text-xs'
      }`}
    >
      <CircleDashed className="w-3.5 h-3.5 shrink-0" />
      <span>{normalized || 'NS'}</span>
    </span>
  );
};
