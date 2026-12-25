import { describe, expect, it } from 'vitest';
import { logKind } from './logKind';

const of = (m: string, level: 'debug' | 'info' | 'warn' = 'debug') => logKind({ m, level });

describe('logKind', () => {
  it('reads the level of a key=value line and the status of a request line', () => {
    expect(of('time=x level=ERROR msg="a"')).toBe('error');
    expect(of('time=x level=WARN msg="a"')).toBe('warn');
    expect(of('time=x level=INFO msg="load failed"')).toBe('info'); // its own level says it
    expect(of('[GIN] 2026/12/25 - 01:14:44 | 200 | 2ms | ::1 | GET "/"')).toBe('request');
    expect(of('[GIN] 2026/12/25 - 01:14:44 | 404 | 2ms | ::1 | GET "/"')).toBe('warn');
    expect(of('[GIN] 2026/12/25 - 01:14:44 | 500 | 2ms | ::1 | GET "/"')).toBe('error');
  });

  it('takes a line of words by its words, and the app\'s own warnings', () => {
    expect(of('Start failed: port in use')).toBe('error');
    expect(of('Health check timed out', 'warn')).toBe('warn');
    expect(of('worker-1 is ready', 'info')).toBe('info');
  });
});
