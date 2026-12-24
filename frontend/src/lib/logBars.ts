// scrollbars of a log, drawn as elements of the page (components/common/ScrollBars.tsx): the system's own come and go on macOS, and
// a bar styled with ::-webkit-scrollbar cannot ease its width. The bars are siblings of the box that scrolls.

const MIN_THUMB = 24;

const sizes = (box: HTMLElement, bar: HTMLElement) => {
  const y = bar.dataset.axis === 'y';
  const view = y ? box.clientHeight : box.clientWidth;
  const total = y ? box.scrollHeight : box.scrollWidth;
  const track = y ? bar.clientHeight : bar.clientWidth;
  const thumb = Math.min(track, Math.max(MIN_THUMB, total ? (track * view) / total : 0));
  return { y, view, total, track, thumb };
};

/** Puts the thumbs where the box is scrolled to; a bar with nothing to scroll is not shown. */
export function syncBars(box: HTMLElement): void {
  box.parentElement?.querySelectorAll<HTMLElement>(':scope > .sbar').forEach((bar) => {
    const { y, view, total, track, thumb } = sizes(box, bar);
    bar.toggleAttribute('data-off', total - view <= 1);
    const at = total > view ? ((track - thumb) * (y ? box.scrollTop : box.scrollLeft)) / (total - view) : 0;
    const el = bar.firstElementChild as HTMLElement;
    el.style[y ? 'height' : 'width'] = `${thumb}px`;
    el.style.transform = y ? `translateY(${at}px)` : `translateX(${at}px)`;
  });
}

/** How far the box scrolls for each px the thumb is dragged. */
export function dragRatio(box: HTMLElement, bar: HTMLElement): number {
  const { view, total, track, thumb } = sizes(box, bar);
  return track > thumb ? (total - view) / (track - thumb) : 0;
}
