import type { ReactNode } from 'react';

/**
 * A title with a description, shown by the page's tooltip (TipHost.tsx). `focusable`: the keyboard can reach it.
 * Not `focusable` inside a label that folds a part: a focusable element there would take the click away from the label.
 */
export function Tip({ text, focusable, children }: { text: string; focusable?: boolean; children: ReactNode }) {
  return <span data-tip={text} aria-description={text} tabIndex={focusable ? 0 : undefined}>{children}</span>;
}
