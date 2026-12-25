import { useEffect, useRef, useState } from 'react';
import { copyText } from '@/lib/clipboard';
import { useT } from '@/locales/useT';
import { useUiStore } from '@/stores/uiStore';
import { Icon } from './Icon';

/** Copies what a list shows; the icon turns into a check for a moment when it worked. `text` is read when the button is pressed. */
export function CopyButton({ text, disabled }: { text: () => string; disabled?: boolean }) {
  const t = useT();
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    if (!(await copyText(text()))) return;
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1500);
  };
  const label = done ? t('btn.copied') : t('btn.copy');
  return <button type="button" className="ibtn" data-tip={label} aria-label={label} disabled={disabled} onClick={() => void copy()}><Icon name={done ? 'check' : 'content_copy'} /></button>;
}

/** Empties what a list shows (the stored record stays: see the stores). */
export function ClearButton({ onClear, disabled }: { onClear: () => void; disabled?: boolean }) {
  const t = useT();
  return <button type="button" className="ibtn" data-tip={t('btn.clear')} aria-label={t('btn.clear')} disabled={disabled} onClick={onClear}><Icon name="delete_sweep" /></button>;
}

/** Switches long log lines between going on to the next row and scrolling sideways; one setting for every log. */
export function WrapButton() {
  const t = useT();
  const on = useUiStore((s) => s.logWrap);
  const toggle = useUiStore((s) => s.toggleLogWrap);
  return <button type="button" className="ibtn" data-tip={t('log.wrap')} aria-label={t('log.wrap')} aria-pressed={on} onClick={toggle}><Icon name="wrap_text" /></button>;
}
