// what kind a log line is, for the filter of the log section. A line is of one kind: Ollama's own lines say their level, its request
// lines their status, and a line of words is taken by the words that the highlighting colours (lib/logHighlight.ts).
import type { LogLine } from '@/stores/logStore';

export const LOG_KINDS = ['error', 'warn', 'request', 'info'] as const;
export type LogKind = (typeof LOG_KINDS)[number];

export function logKind({ m, level }: Pick<LogLine, 'm' | 'level'>): LogKind {
  const status = /^\[GIN\][^|]*\| *([1-5]\d\d) \|/.exec(m)?.[1];
  if (status) return status >= '500' ? 'error' : status >= '400' ? 'warn' : 'request';
  if (m.startsWith('time=')) return /\blevel=(?:ERROR|FATAL)\b/.test(m) ? 'error' : /\blevel=WARN\b/.test(m) ? 'warn' : 'info';
  if (/\b(?:ERROR|FATAL|[Ee]rror|[Ff]ailed|panic)\b/.test(m)) return 'error';
  return level === 'warn' || /\b(?:WARN|WARNING|[Ww]arning)\b/.test(m) ? 'warn' : 'info';
}
