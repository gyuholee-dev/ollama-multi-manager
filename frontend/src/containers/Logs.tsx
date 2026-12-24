import { ClearButton, CopyButton, WrapButton } from '@/components/common/ListTools';
import { LogArea } from '@/components/common/LogArea';
import { Section } from '@/components/common/Section';
import { hms } from '@/lib/format';
import { useT } from '@/locales/useT';
import { useLogStore, type StoredLine } from '@/stores/logStore';
import { useUiStore } from '@/stores/uiStore';

export function Logs() {
  const t = useT();
  const lines = useLogStore((s) => s.lines);
  const filter = useUiStore((s) => s.logFilter);
  const setFilter = useUiStore((s) => s.setLogFilter);
  const clear = useLogStore((s) => s.clear);
  const sources = ['app', ...new Set(lines.map((l) => l.src).filter((s) => s !== 'app'))];
  const active = filter === 'all' || sources.includes(filter) ? filter : 'all'; // a source that is gone falls back to "all"
  const shown = lines.filter((l) => active === 'all' || l.src === active);
  const lineText = (l: StoredLine): string => `[${hms(l.ts)}] ${active === 'all' ? `[${l.src}] ` : ''}${l.m}`;
  const text = shown.map(lineText).join('\n'); // what "copy" takes

  const label = (name: string) => (name === 'all' ? t('log.all') : name === 'app' ? t('log.app') : name);
  const tabs = (
    <div id="ltabs" className="tabs">
      {['all', ...sources].map((name) => (
        <button key={name} className={`small${name === active ? ' on' : ''}`} onClick={() => setFilter(name)}>{label(name)}</button>
      ))}
    </div>
  );

  return (
    <Section id="logs" tabs={tabs} tools={<><WrapButton /><CopyButton text={() => text} disabled={!text} /><ClearButton onClear={() => clear(active)} disabled={!text} /></>}>
      <div id="lbox" className="lbox"><LogArea id="logs" name="logs" lines={shown} source={active === 'all'} resetKey={active} /></div>
    </Section>
  );
}
