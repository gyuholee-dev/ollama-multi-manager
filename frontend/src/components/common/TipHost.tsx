import { useEffect, useRef } from 'react';

/** How long the pointer (or the focus) stays on an element before its tooltip shows, in ms. */
const DELAY = 500;

/** The text to show for an element, or nothing: `data-tip-collapsed` asks for it only while the element's own label is hidden (a narrow window). */
function tipOf(el: HTMLElement): string {
  const label = el.hasAttribute('data-tip-collapsed') ? el.querySelector<HTMLElement>('span:not(.material-icons)') : null;
  return label?.offsetParent ? '' : el.dataset.tip ?? '';
}

/**
 * The one tooltip of the page: any element with `data-tip` shows it while the pointer is on it or it has the keyboard focus, and it goes
 * with Escape, a scroll, a press or leaving. It is a popover, so no scrolling box or dialog cuts it off.
 */
export function TipHost() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let at: HTMLElement | null = null;
    let timer = 0;
    const hide = () => { window.clearTimeout(timer); at = null; if (el.matches(':popover-open')) el.hidePopover(); };
    const show = (target: HTMLElement) => {
      const text = tipOf(target);
      if (!text || !target.isConnected) { hide(); return; }
      el.textContent = text;
      el.showPopover();
      // below the element (centred under a button, from the left edge of a title), or above it when there is no room, and inside the window
      const a = target.getBoundingClientRect();
      const left = target.matches('button,a') ? a.left + (a.width - el.offsetWidth) / 2 : a.left;
      const below = a.bottom + 6;
      el.style.left = `${Math.max(8, Math.min(left, window.innerWidth - el.offsetWidth - 8))}px`;
      el.style.top = `${below + el.offsetHeight > window.innerHeight - 8 ? a.top - 6 - el.offsetHeight : below}px`;
    };
    // not at once: a pointer only passing over shows nothing
    const wait = (target: HTMLElement) => { hide(); at = target; timer = window.setTimeout(() => show(target), DELAY); };
    const find = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>('[data-tip]') : null);
    const over = (e: Event) => { const t = find(e.target); if (!t) hide(); else if (t !== at) wait(t); };
    const focus = (e: Event) => { const t = find(e.target); if (t?.matches(':focus-visible')) wait(t); };
    // Escape closes the tooltip only, not the dialog or panel around it
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && el.matches(':popover-open')) { e.preventDefault(); e.stopPropagation(); hide(); } };
    const events: [string, EventListener][] = [['mouseover', over], ['focusin', focus], ['focusout', hide], ['scroll', hide], ['mousedown', hide], ['keydown', key as EventListener]];
    events.forEach(([name, fn]) => window.addEventListener(name, fn, true));
    document.documentElement.addEventListener('mouseleave', hide);
    return () => {
      events.forEach(([name, fn]) => window.removeEventListener(name, fn, true));
      document.documentElement.removeEventListener('mouseleave', hide);
      hide();
    };
  }, []);

  return <div ref={box} role="tooltip" className="tipbox" popover="manual" />;
}
