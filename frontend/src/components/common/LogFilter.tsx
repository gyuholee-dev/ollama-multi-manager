import { LOG_KINDS, type LogKind } from '@/lib/logKind';
import { useT } from '@/locales/useT';
import { useUiStore } from '@/stores/uiStore';
import { Icon } from './Icon';

interface PickProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

/** A select in a section header, looking like the buttons beside it. */
function HeadSelect({ label, value, onChange, options }: PickProps) {
  return (
    <span className="hsel">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Icon name="expand_more" />
    </span>
  );
}

/** The log section's filter: whose lines (all, the app's, an instance's). */
export function LogSourceSelect({ sources, value }: { sources: string[]; value: string }) {
  const t = useT();
  const setFilter = useUiStore((s) => s.setLogFilter);
  const label = (name: string) => (name === 'all' ? t('log.allSources') : name === 'app' ? t('log.app') : name);
  return <HeadSelect label={t('log.source')} value={value} onChange={setFilter} options={['all', ...sources].map((name) => ({ value: name, label: label(name) }))} />;
}

/** The log section's filter: the kind of line. */
export function LogKindSelect() {
  const t = useT();
  const kind = useUiStore((s) => s.logKind);
  const setKind = useUiStore((s) => s.setLogKind);
  return <HeadSelect label={t('log.kind')} value={kind} onChange={(v) => setKind(v as LogKind | 'all')} options={(['all', ...LOG_KINDS] as const).map((k) => ({ value: k, label: t(`log.kind.${k}`) }))} />;
}

/** The search of the log, over its box, filtering as it is typed. Escape or the close button ends the search. */
export function LogSearch({ onClose }: { onClose: () => void }) {
  const t = useT();
  const query = useUiStore((s) => s.logQuery);
  const setQuery = useUiStore((s) => s.setLogQuery);
  return (
    <div className="logsearch">
      <Icon name="search" />
      <input type="text" autoFocus spellCheck={false} aria-label={t('log.search')} placeholder={t('log.search')} value={query}
        onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }} />
      <button type="button" className="ibtn" aria-label={t('log.closeSearch')} onClick={onClose}><Icon name="close" /></button>
    </div>
  );
}
