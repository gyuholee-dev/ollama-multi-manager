// the found words of a log search are painted over the text (CSS Custom Highlight API): the lines' own elements stay as they are, so a
// match may run over pieces of different colours and a selection is not disturbed. styles/_logs.scss: ::highlight(log-search)

export function paintMatches(box: HTMLElement, query: string): void {
  if (typeof Highlight === 'undefined') return;
  const needle = query.toLowerCase();
  const found: Range[] = [];
  if (needle) {
    for (const line of Array.from(box.children)) {
      const nodes: Text[] = [];
      const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) nodes.push(walk.currentNode as Text);
      const text = nodes.map((n) => n.data).join('').toLowerCase();
      for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + needle.length)) {
        const range = document.createRange();
        let from = 0;
        for (const node of nodes) {
          const to = from + node.length;
          if (at >= from && at < to) range.setStart(node, at - from);
          if (at + needle.length > from && at + needle.length <= to) range.setEnd(node, at + needle.length - from);
          from = to;
        }
        found.push(range);
      }
    }
  }
  CSS.highlights.set('log-search', new Highlight(...found));
}
