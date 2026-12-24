import { memo } from 'react';
import { hms } from '@/lib/format';
import { highlight } from '@/lib/logHighlight';
import type { StoredLine } from '@/stores/logStore';

/** A line of a log area, an element of its own (a selection in it survives new lines). `source` also names where it is from. */
export const LogLine = memo(function LogLine({ line, source = false }: { line: StoredLine; source?: boolean }) {
  return (
    <div className={line.level === 'warn' ? 'logl logl--warn' : 'logl'}>
      {`[${hms(line.ts)}] `}
      {source && <><span className="hl-src">{`[${line.src}]`}</span>{' '}</>}
      {highlight(line.m).map((p, i) => (p.kind ? <span className={`hl-${p.kind}`} key={i}>{p.text}</span> : p.text))}
    </div>
  );
});
