import { useRef, useState, type KeyboardEvent } from 'react';
import { ClearButton, CopyButton, WrapButton } from '@/components/common/ListTools';
import { LogArea } from '@/components/common/LogArea';
import { LogKindSelect, LogSearch, LogSourceSelect } from '@/components/common/LogFilter';
import { Section } from '@/components/common/Section';
import { hms } from '@/lib/format';
import { logKind } from '@/lib/logKind';
import { useT } from '@/locales/useT';
import { useLogStore, type StoredLine } from '@/stores/logStore';
import { useUiStore } from '@/stores/uiStore';

export function Logs() {
  const t = useT();
  const lines = useLogStore((s) => s.lines);
  const filter = useUiStore((s) => s.logFilter);
  const clear = useLogStore((s) => s.clear);
  const kind = useUiStore((s) => s.logKind);
  const query = useUiStore((s) => s.logQuery);
  const setQuery = useUiStore((s) => s.setLogQuery);
  const sources = ['app', ...new Set(lines.map((l) => l.src).filter((s) => s !== 'app'))];
  const active = filter === 'all' || sources.includes(filter) ? filter : 'all'; // a source that is gone falls back to "all"
  const ofSource = lines.filter((l) => active === 'all' || l.src === active);
  const lineText = (l: StoredLine): string => `[${hms(l.ts)}] ${active === 'all' ? `[${l.src}] ` : ''}${l.m}`;
  const needle = query.toLowerCase();
  // what is shown: of the chosen source, of the chosen kind, with the words searched for
  const shown = ofSource.filter((l) => (kind === 'all' || logKind(l) === kind) && (!needle || lineText(l).toLowerCase().includes(needle)));
  const text = shown.map(lineText).join('\n'); // what "copy" takes

  // the search is called up from the log itself (Ctrl+F, Cmd+F on macOS; by the key's place, for any input language)
  const [searching, setSearching] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.code !== 'KeyF') return;
    e.preventDefault();
    setSearching(true);
    box.current?.querySelector<HTMLInputElement>('.logsearch input')?.select();
  };
  const endSearch = () => {
    setSearching(false);
    setQuery('');
    box.current?.querySelector<HTMLElement>('.logs')?.focus();
  };

  return (
    <Section id="logs" fill tools={<>
      <LogSourceSelect sources={sources} value={active} />
      <LogKindSelect />
      <WrapButton /><CopyButton text={() => text} disabled={!text} /><ClearButton onClear={() => clear(active)} disabled={!ofSource.length} />
    </>}>
      <div className="lbox" ref={box} onKeyDown={onKeyDown}>
        {(searching || query) && <LogSearch onClose={endSearch} />}
        <LogArea name="logs" focusable lines={shown} source={active === 'all'} resetKey={`${active}/${kind}/${query}`} query={query} empty={ofSource.length ? t('log.noMatch') : undefined} />
      </div>
    </Section>
  );
}
