// a log that scrolls sideways

// selecting text in it: the browser scrolls on towards the end of the longest line. While the button is
// held, the area goes no further than the end of the line under the pointer.

export function limitDragScroll(box: HTMLElement, startY: number): void {
  const from = box.scrollLeft; // where the reader already is stays allowed
  const pad = parseFloat(getComputedStyle(box).paddingRight) || 0;
  let y = startY;
  const clamp = () => {
    const frame = box.getBoundingClientRect();
    const at = Math.min(Math.max(y, frame.top + 1), frame.top + box.clientHeight - 1); // (beyond the area: its first or last row in view)
    const line = Array.from(box.children).find((c) => c.getBoundingClientRect().bottom > at) as HTMLElement | undefined;
    if (!line) return;
    const end = line.getBoundingClientRect().right - frame.left + box.scrollLeft + pad - box.clientWidth;
    const max = Math.max(from, end);
    if (box.scrollLeft > max) box.scrollLeft = max;
  };
  const move = (e: MouseEvent) => { y = e.clientY; clamp(); };
  const stop = () => {
    window.removeEventListener('mousemove', move);
    window.removeEventListener('mouseup', stop);
    box.removeEventListener('scroll', clamp);
  };
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', stop);
  box.addEventListener('scroll', clamp);
}

/** Marks the lines that go on past the right edge of a log that does not wrap: only those fade out there (styles/_logs.scss). */
export function markCutLines(box: HTMLElement): void {
  const edge = box.scrollLeft + box.clientWidth - (parseFloat(getComputedStyle(box).paddingLeft) || 0); // the right edge, as far from where a line starts
  const lines = Array.from(box.children) as HTMLElement[];
  const cut = lines.map((l) => l.offsetWidth > edge + 1); // (all read before any is written)
  lines.forEach((l, i) => l.toggleAttribute('data-cut', cut[i] ?? false));
}
