import type { ReactNode } from 'react';
import { useT } from '@/locales/useT';
import { useUiStore, type SectionId } from '@/stores/uiStore';
import { Icon } from './Icon';
import { Tip } from './Tip';

interface Props {
  id: SectionId;
  /** The section's name, where it is not the translation of `sec.<id>` (the monitor window's sections). */
  title?: string;
  /** A description of the section, in a tooltip on its name. */
  hint?: string;
  /** Buttons shown in the section's header, before the collapse button. */
  tabs?: ReactNode;
  /** Icon buttons at the right end of the header, between the tabs and the collapse button (hidden with the tabs while the section is collapsed). */
  tools?: ReactNode;
  /** The tools take all the room beside the title. */
  fill?: boolean;
  children: ReactNode;
}

/** A collapsible block of the page: title, optional tab buttons, and a collapse button. */
export function Section({ id, title, hint: about, tabs, tools, fill, children }: Props) {
  const t = useT();
  const collapsed = useUiStore((s) => s.collapsed.includes(id));
  const toggle = useUiStore((s) => s.toggleSection);
  const name = title ?? t(`sec.${id}`);
  const hint = t(collapsed ? 'sec.show' : 'sec.hide');
  return (
    <section data-t={id} className={collapsed ? 'off' : undefined}>
      <div className="sh">
        <h3>{about ? <Tip text={about} focusable>{name}</Tip> : name}</h3>
        {tabs}
        {tools && <div className={fill ? 'sh__tools sh__tools--fill' : 'sh__tools'}>{tools}</div>}
        <button className="tog" data-tip={hint} aria-label={`${name} ${hint}`} onClick={() => toggle(id)}>
          <Icon name="expand_more" />
        </button>
      </div>
      <div className="section__panel"><div className="section__inner">{children}</div></div>
    </section>
  );
}
