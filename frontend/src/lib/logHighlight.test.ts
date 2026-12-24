import { describe, expect, it } from 'vitest';
import { highlight } from './logHighlight';

const kinds = (m: string) => highlight(m).filter((p) => p.kind).map((p) => [p.kind, p.text]);

describe('highlight', () => {
  it('keeps the message as it was', () => {
    for (const m of ['', 'plain', 'time=2026-12-25T01:09:53.387+09:00 level=INFO msg="a \\"b\\"" n=3']) expect(highlight(m).map((p) => p.text).join('')).toBe(m);
  });

  it('brings out the message of a key=value line and dims what every line has', () => {
    expect(kinds('time=2026-12-25T01:09:53+09:00 level=WARN source=types.go:32 msg="load failed" env="an error" n=1'))
      .toEqual([['dim', 'time=2026-12-25T01:09:53+09:00'], ['dim', 'level='], ['warn', 'WARN'], ['dim', 'source=types.go:32'], ['dim', 'msg='], ['msg', '"load failed"'], ['dim', 'env='], ['dim', 'n=']]);
  });

  it('marks a request line by its status, and a line of words as a message', () => {
    expect(kinds('[GIN] 2026/12/25 - 01:14:44 | 404 |   2.79ms |  127.0.0.1 | GET  "/api/tags"')).toEqual([['warn', '404'], ['word', 'GET']]);
    expect(kinds('worker-1 is ready')).toEqual([['msg', 'worker-1 is ready']]);
  });
});
