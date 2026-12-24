import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { limitDragScroll, markCutLines } from '@/lib/logScroll';
import type { StoredLine } from '@/stores/logStore';
import { useUiStore } from '@/stores/uiStore';
import { syncBars } from '@/lib/logBars';
import { LogLine } from './LogLine';
import { ScrollBars } from './ScrollBars';

interface Props {
  id?: string;
  name: 'logs' | 'ilog'; // the log of the main view, or an instance's in its monitor
  lines: StoredLine[];
  source?: boolean; // each line names where it is from
  resetKey?: string; // when it changes, the area jumps to the newest line
}

/** A scrolling log: it follows the newest line, and shows which lines go on to the right when wrapping is off. */
export function LogArea({ id, name, lines, source = false, resetKey }: Props) {
  const wrap = useUiStore((s) => s.logWrap);
  const box = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const newest = lines.at(-1)?.id;

  const mark = useCallback(() => { if (box.current) { markCutLines(box.current); syncBars(box.current); } }, []);
  // Keep following the newest line only when the reader was already at the end.
  const el = box.current;
  if (el) atEnd.current = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
  useLayoutEffect(() => {
    if (box.current && atEnd.current) box.current.scrollTop = box.current.scrollHeight;
  }, [newest, lines.length, wrap]);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [resetKey]);
  useLayoutEffect(mark);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(mark);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [mark]);

  // a selection in the log is what the shell's "Copy" menu takes
  return (
    <div className={wrap ? 'logbox' : 'logbox nowrap'}>
      <div id={id} className={name} ref={box} data-copy-area="" onScroll={mark} onMouseDown={(e) => { if (!wrap && e.button === 0) limitDragScroll(e.currentTarget, e.clientY); }}>
        {lines.map((l) => <LogLine key={l.id} line={l} source={source} />)}
      </div>
      <ScrollBars box={box} />
    </div>
  );
}
