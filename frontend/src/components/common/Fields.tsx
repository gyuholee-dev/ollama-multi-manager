// the fields that the forms (settings, new instance, the details' edit mode) share; their look: styles/_form.scss
import { useState, type ReactNode } from 'react';
import { useT } from '@/locales/useT';
import { Icon } from './Icon';

/** A group of a form: its title, then the fields. */
export const FormGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="box fgroup"><div className="fgroup__head"><h4 className="fgroup__title">{title}</h4></div>{children}</div>
);

export function SwitchField({ id, label, hint, checked, disabled, onChange }: { id: string; label: string; hint?: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={hint ? 'fld fld--note' : 'fld'}>
      <label className="fld__label" htmlFor={id}>{label}</label>
      <input id={id} className="sw" type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {hint && <span className="fld__note sub">{hint}</span>}
    </div>
  );
}

export function SelectField({ id, label, hint, value, options, onChange }: { id: string; label: string; hint?: string; value: string | number; options: [string | number, string][]; onChange: (v: string) => void }) {
  return (
    <div className={hint ? 'fld fld--note' : 'fld'}>
      <label className="fld__label" htmlFor={id}>{label}</label>
      <span className="fld__select">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([k, text]) => <option key={k} value={k}>{text}</option>)}</select>
        <Icon name="expand_more" />
      </span>
      {hint && <span className="fld__note sub">{hint}</span>}
    </div>
  );
}

/** `done` is true for a moment after `flash()`: the check mark on a button that copied something. */
export function useDone(): [boolean, () => void] {
  const [done, setDone] = useState(false);
  return [done, () => { setDone(true); setTimeout(() => setDone(false), 1500); }];
}

const look = (done: boolean) => (done ? 'inline inline--done' : 'inline');

export function CopyInline({ done, onClick }: { done: boolean; onClick: () => void }) {
  const t = useT();
  return <button type="button" className={look(done)} aria-label={t('btn.copy')} title={done ? t('btn.copied') : t('btn.copy')} onClick={onClick}><Icon name={done ? 'check' : 'content_copy'} /></button>;
}

export function KeyInline({ done = false, onClick }: { done?: boolean; onClick: () => void }) {
  const t = useT();
  return <button type="button" className={look(done)} aria-label={t('btn.genKey')} data-tip={t('btn.genKey')} onClick={onClick}><Icon name={done ? 'check' : 'autorenew'} /></button>;
}
