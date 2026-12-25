import { useEffect, useState } from 'react';
import { log } from '@/app/log';
import { clearMcpToken, clearMetricsToken, commitMcpToken, commitMetricsToken, commitPassword, commitSetting, readMcpToken, readMetricsToken, resetSettings } from '@/app/settingsActions';
import { DialogBody, PageTitle } from '@/components/common/Dialog';
import { CopyInline, FormGroup, KeyInline, SelectField, SwitchField, useDone } from '@/components/common/Fields';
import { pickPath } from '@/desktop';
import { copyText } from '@/lib/clipboard';
import { randomKey } from '@/lib/random';
import { LOCALES } from '@/locales';
import { useT } from '@/locales/useT';
import { useDialogStore } from '@/stores/dialogStore';
import { useMonitorStore } from '@/stores/monitorStore';
import { useSettingsStore, type Cfg } from '@/stores/settingsStore';

/** Every change is stored the moment it is made (switches and lists at once, text and numbers when the field is left). */
export function SettingsPage() {
  const t = useT();
  const close = useDialogStore((s) => s.close);
  const cfg = useSettingsStore((s) => s.cfg);
  const edit = useSettingsStore((s) => s.edit);
  const version = useMonitorStore((s) => s.info?.version ?? '?');
  const platform = useMonitorStore((s) => s.info?.platform);
  const lanIp = useMonitorStore((s) => s.info?.lan_ip);
  const [copied, flashCopied] = useDone();
  const address = cfg.extMon && lanIp ? `http://${lanIp}:${cfg.monPort}` : ''; // empty while remote monitoring is off
  const copyAddress = async () => {
    if (!address || !(await copyText(address))) return;
    flashCopied();
  };
  const pwSet = useMonitorStore((s) => s.info?.external_monitoring.password_set ?? false);
  const tokenSet = useMonitorStore((s) => s.info?.external_monitoring.metrics_token_set ?? false);
  const [pw, setPw] = useState('');
  const [token, setToken] = useState('');
  const [savedToken, setSavedToken] = useState(''); // what the backend has; the field is edited freely and saved when it is left
  useEffect(() => { // the saved token is shown as it is, to be copied
    if (!tokenSet) { setToken(''); setSavedToken(''); return; }
    let live = true;
    void readMetricsToken().then((v) => { if (live) { setToken(v); setSavedToken(v); } });
    return () => { live = false; };
  }, [tokenSet]);

  const apply = (patch: Partial<Cfg>, field: keyof Cfg) => { edit(patch); void commitSetting(field); };
  const onEnter = (field: keyof Cfg) => (e: React.KeyboardEvent) => { if (e.key === 'Enter') void commitSetting(field); };

  const browse = async (field: 'exe' | 'modelsPath') => {
    const picked = await pickPath(field === 'exe' ? 'file' : 'dir', cfg[field], t('set.browse'));
    if (!picked) return;
    log(`Path selected: ${picked}`);
    apply({ [field]: picked }, field);
  };
  const [tokenDone, flashDone] = useDone(); // the token is on the clipboard (the check mark on the button)
  const copyToken = async () => { if (token && (await copyText(token))) flashDone(); };
  // typed, pasted or emptied by the user: emptying removes the token; a rejected one (too short) goes back to the saved value
  const saveToken = async () => {
    if (token === savedToken) return;
    const ok = token ? await commitMetricsToken(token) : await clearMetricsToken();
    if (ok) setSavedToken(token); else setToken(savedToken);
  };
  const generateToken = async () => {
    const fresh = randomKey();
    if (!(await commitMetricsToken(fresh, true))) return;
    setToken(fresh); setSavedToken(fresh); // filled in, and copied right away
    if (await copyText(fresh)) flashDone();
  };
  // the MCP server: its own token, shown to be copied like the metrics token
  const mcp = useMonitorStore((s) => s.info?.mcp);
  const mcpTokenSet = mcp?.token_set ?? false;
  const [mcpToken, setMcpToken] = useState('');
  const [savedMcpToken, setSavedMcpToken] = useState('');
  const [mcpDone, flashMcp] = useDone();
  const [mcpAddrDone, flashMcpAddr] = useDone();
  useEffect(() => {
    if (!mcpTokenSet) { setMcpToken(''); setSavedMcpToken(''); return; }
    let live = true;
    void readMcpToken().then((v) => { if (live) { setMcpToken(v); setSavedMcpToken(v); } });
    return () => { live = false; };
  }, [mcpTokenSet]);
  const saveMcpToken = async () => {
    if (mcpToken === savedMcpToken) return;
    const ok = mcpToken ? await commitMcpToken(mcpToken) : await clearMcpToken();
    if (ok) setSavedMcpToken(mcpToken); else setMcpToken(savedMcpToken);
  };
  const generateMcpToken = async () => {
    const fresh = randomKey();
    if (!(await commitMcpToken(fresh, true))) return;
    setMcpToken(fresh); setSavedMcpToken(fresh);
    if (await copyText(fresh)) flashMcp();
  };
  const mcpAddress = cfg.mcpOn && mcpTokenSet ? `http://${lanIp ?? '127.0.0.1'}:${cfg.mcpPort}${mcp?.path ?? '/mcp'}` : '';
  const copyMcpAddress = async () => { if (mcpAddress && (await copyText(mcpAddress))) flashMcpAddr(); };
  const savePw = async () => { if (pw && (await commitPassword(pw))) setPw(''); };
  const save = () => { log('Settings saved'); close(); }; // every change is already stored; this just closes the window

  return (
    <>
      <PageTitle onClose={close}>{t('set.title')}</PageTitle>
      <DialogBody>
      <div>
        <FormGroup title={t('set.general')}>
          <SelectField id="lang" label={t('set.lang')} value={cfg.lang} options={Object.keys(LOCALES).map((k) => [k, LOCALES[k]?._name ?? k])} onChange={(v) => apply({ lang: v }, 'lang')} />
          <SelectField id="t" label={t('set.theme')} value={cfg.theme} onChange={(v) => apply({ theme: v as Cfg['theme'] }, 'theme')}
            options={[['system', t('theme.system')], ['light', t('theme.light')], ['dark', t('theme.dark')]]} />
          <SwitchField id="lg" label={t('set.login')} checked={cfg.login} onChange={(v) => apply({ login: v }, 'login')} />
          <SwitchField id="tray" label={t('set.tray')} checked={cfg.tray} onChange={(v) => apply({ tray: v }, 'tray')} />
        </FormGroup>
        <FormGroup title={t('set.web')}>
          <SwitchField id="em" label={t('set.ext')} hint={t('set.extHint')} checked={cfg.extMon} onChange={(v) => apply({ extMon: v }, 'extMon')} />
          <div className="fld"><label className="fld__label" htmlFor="mport">{t('set.extPort')}</label>
            <input id="mport" className="fld__text" type="number" min={1024} max={65535} value={cfg.monPort} onChange={(e) => edit({ monPort: +e.target.value })}
              onBlur={() => void commitSetting('monPort')} onKeyDown={onEnter('monPort')} /></div>
          <div className="fld fld--note"><label className="fld__label" htmlFor="mpw">{t('set.extPw')}</label>
            <input id="mpw" className="fld__text" type="password" autoComplete="new-password" value={pw} placeholder={pwSet ? t('set.extPwSet') : t('set.extPwUnset')}
              onChange={(e) => setPw(e.target.value)} onBlur={() => void savePw()} onKeyDown={(e) => { if (e.key === 'Enter') void savePw(); }} />
            <span className="fld__note sub">{t('set.extPwHint')}</span></div>
          <div className="fld fld--note"><label className="fld__label" htmlFor="mxt">{t('set.mxToken')}</label>
            <span className="fld__group fld__group--rest"><input id="mxt" className="fld__text" type="text" autoComplete="off" spellCheck={false} value={token} placeholder={t('set.extPwUnset')}
              onChange={(e) => setToken(e.target.value)} onBlur={() => void saveToken()} onKeyDown={(e) => { if (e.key === 'Enter') void saveToken(); }} />
            {token
              ? <CopyInline done={tokenDone} onClick={() => void copyToken()} />
              : <KeyInline done={tokenDone} onClick={() => void generateToken()} />}</span>
            <span className="fld__note sub">{t('set.mxTokenHint')}</span></div>
          <div className="fld"><label className="fld__label" htmlFor={address ? 'maddr' : undefined}>{t('set.extAddr')}</label>
            {address ? (
              <span className="fld__group">
                <input id="maddr" className="fld__text" readOnly value={address} />
                <CopyInline done={copied} onClick={() => void copyAddress()} />
              </span>
            ) : <span className="fld__static">{t('set.extAddrOff')}</span>}</div>
        </FormGroup>
        <FormGroup title={t('set.mcp')}>
          <SwitchField id="mcpon" label={t('set.mcpOn')} hint={t('set.mcpHint')} checked={cfg.mcpOn} onChange={(v) => apply({ mcpOn: v }, 'mcpOn')} />
          <SwitchField id="mcpctl" label={t('set.mcpControl')} hint={t('set.mcpControlHint')} checked={cfg.mcpControl} onChange={(v) => apply({ mcpControl: v }, 'mcpControl')} />
          <div className="fld"><label className="fld__label" htmlFor="mcpport">{t('set.mcpPort')}</label>
            <input id="mcpport" className="fld__text" type="number" min={1024} max={65535} value={cfg.mcpPort} onChange={(e) => edit({ mcpPort: +e.target.value })}
              onBlur={() => void commitSetting('mcpPort')} onKeyDown={onEnter('mcpPort')} /></div>
          <div className="fld fld--note"><label className="fld__label" htmlFor="mcptoken">{t('set.mcpToken')}</label>
            <span className="fld__group fld__group--rest"><input id="mcptoken" className="fld__text" type="text" autoComplete="off" spellCheck={false} value={mcpToken} placeholder={t('set.extPwUnset')}
              onChange={(e) => setMcpToken(e.target.value)} onBlur={() => void saveMcpToken()} onKeyDown={(e) => { if (e.key === 'Enter') void saveMcpToken(); }} />
            {mcpToken
              ? <CopyInline done={mcpDone} onClick={() => void copyText(mcpToken).then((ok) => { if (ok) flashMcp(); })} />
              : <KeyInline done={mcpDone} onClick={() => void generateMcpToken()} />}</span>
            <span className="fld__note sub">{t('set.mcpTokenHint')}</span></div>
          <div className="fld"><label className="fld__label" htmlFor={mcpAddress ? 'mcpaddr' : undefined}>{t('set.mcpAddr')}</label>
            {mcpAddress ? (
              <span className="fld__group">
                <input id="mcpaddr" className="fld__text" readOnly value={mcpAddress} />
                <CopyInline done={mcpAddrDone} onClick={() => void copyMcpAddress()} />
              </span>
            ) : <span className="fld__static">{cfg.mcpOn && !mcpTokenSet ? t('set.mcpNeedToken') : t('set.mcpOff')}</span>}</div>
        </FormGroup>
        <FormGroup title={t('set.monitor')}>
          {platform === 'darwin' && <SwitchField id="pm" label={t('set.pm')} hint={t('set.pmHint')} checked={false} disabled onChange={() => undefined} />}
          <SwitchField id="dol" label={t('set.defOllama')} hint={t('set.defOllamaHint')} checked={cfg.defOllama} onChange={(v) => apply({ defOllama: v }, 'defOllama')} />
          <SelectField id="vw" label={t('set.vramWarn')} hint={t('set.vramWarnHint')} value={cfg.vramWarn} options={[70, 75, 80, 85, 90, 95].map((n) => [n, `${n}%`])} onChange={(v) => apply({ vramWarn: +v }, 'vramWarn')} />
          <SelectField id="iv" label={t('set.interval')} hint={t('set.intervalHint')} value={cfg.interval} options={[1, 3, 5, 10].map((n) => [n, t('sec.n', { n })])} onChange={(v) => apply({ interval: +v }, 'interval')} />
          <SelectField id="kd" label={t('set.keep')} hint={t('set.keepHint')} value={cfg.keepDays} options={[1, 3, 7, 14, 30].map((n) => [n, t('day.n', { n })])} onChange={(v) => apply({ keepDays: +v }, 'keepDays')} />
        </FormGroup>
        <FormGroup title={t('new.server')}>
          <div className="fld fld--stack"><label className="fld__label" htmlFor="ex">{t('set.exe')}</label>
            <span className="pr">
              <input id="ex" className="fld__box" value={cfg.exe} placeholder={t('set.exePh')} onChange={(e) => edit({ exe: e.target.value })}
                onBlur={() => void commitSetting('exe')} onKeyDown={onEnter('exe')} />
              <button type="button" onClick={() => void browse('exe')}>{t('set.browse')}</button>
            </span></div>
          <div className="fld fld--stack"><label className="fld__label" htmlFor="mp">{t('set.models')}</label>
            <span className="pr">
              <input id="mp" className="fld__box" value={cfg.modelsPath} placeholder="~/.ollama/models" onChange={(e) => edit({ modelsPath: e.target.value })}
                onBlur={() => void commitSetting('modelsPath')} onKeyDown={onEnter('modelsPath')} />
              <button type="button" onClick={() => void browse('modelsPath')}>{t('set.browse')}</button>
            </span></div>
        </FormGroup>
        <FormGroup title={t('set.update')}>
          <div className="fld fld--btn">
            <label className="fld__label">{t('set.ver', { v: `v${version}` })}</label>
            <button type="button" className="inline" aria-label={t('set.check')} data-tip={t('set.check')} disabled><span className="material-icons">sync</span></button>{/* not wired yet */}
          </div>
        </FormGroup>
      </div>
      <div className="btns" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
        <button type="button" onClick={() => void resetSettings()}>{t('set.reset')}</button>
        <button type="button" className="primary" onClick={save}>{t('set.save')}</button>
      </div>
      </DialogBody>
    </>
  );
}
