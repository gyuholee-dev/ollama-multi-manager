import { useRef, type PointerEvent, type RefObject } from 'react';
import { dragRatio } from '@/lib/logBars';

/** One bar of a scrolling box: the thumb is dragged, a press beside it brings the thumb there. `syncBars` (lib/logBars.ts) places the thumb. */
function ScrollBar({ box, axis }: { box: RefObject<HTMLDivElement | null>; axis: 'x' | 'y' }) {
  const from = useRef({ pointer: 0, scroll: 0 });
  const y = axis === 'y';
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    const thumb = e.currentTarget.firstElementChild as HTMLElement;
    if (!el || e.button !== 0) return;
    e.preventDefault(); // (no selection starts)
    const point = y ? e.clientY : e.clientX;
    // beside the thumb: it comes to the place pressed (its middle under the pointer), and can be dragged on from there
    if (e.target !== thumb) {
      const bar = e.currentTarget.getBoundingClientRect();
      const size = thumb.getBoundingClientRect();
      const to = (point - (y ? bar.top + size.height / 2 : bar.left + size.width / 2)) * dragRatio(el, e.currentTarget);
      if (y) el.scrollTop = to;
      else el.scrollLeft = to;
    }
    thumb.setPointerCapture(e.pointerId);
    from.current = { pointer: point, scroll: y ? el.scrollTop : el.scrollLeft };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || !(e.target as HTMLElement).hasPointerCapture?.(e.pointerId)) return;
    const to = from.current.scroll + ((y ? e.clientY : e.clientX) - from.current.pointer) * dragRatio(el, e.currentTarget);
    if (y) el.scrollTop = to;
    else el.scrollLeft = to;
  };
  return (
    <div className="sbar" data-axis={axis} data-off="" aria-hidden="true" onPointerDown={down} onPointerMove={move} onWheel={(e) => box.current?.scrollBy({ left: e.deltaX, top: e.deltaY })}>
      <div className="sbar__thumb" />
    </div>
  );
}

export const ScrollBars = ({ box }: { box: RefObject<HTMLDivElement | null> }) => (
  <>
    <ScrollBar box={box} axis="y" />
    <ScrollBar box={box} axis="x" />
  </>
);
