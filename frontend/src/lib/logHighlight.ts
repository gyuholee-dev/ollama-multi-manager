// highlighting of a log message: what to read stands out, the rest of an Ollama key=value line steps back, and only what needs
// attention has a colour. The pieces put together are the message as it was, in its order (what is selected or copied does not change).

export interface Piece {
  text: string;
  kind?: 'msg' | 'dim' | 'word' | 'ok' | 'warn' | 'err';
}

// one alternative per kind, tried in this order at each place
const TOKEN = new RegExp([
  /(?<dim>(?<![\w.])(?:time=\S+|level=(?:INFO|DEBUG)\b|source=\S+))/, // what every line of Ollama's has
  /(?<msg>(?<=(?<![\w.])msg=)(?:"(?:\\.|[^"\\])*"|\S+))/,
  /(?<str>"(?:\\.|[^"\\])*")/, // another quoted value: no words are looked for inside it
  /(?<status>(?<=\| )[1-5]\d\d(?= \|))/, // the status of a request line
  /(?<word>\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b)/,
  /(?<err>\b(?:ERROR|FATAL|[Ee]rror|[Ff]ailed|panic)\b)/,
  /(?<warn>\b(?:WARN|WARNING|[Ww]arning)\b)/,
  /(?<key>(?<![\w.])[A-Za-z_][\w.]*=)/,
].map((r) => r.source).join('|'), 'g');

export function highlight(m: string): Piece[] {
  const plain = !/^(?:time=|\[GIN\])/.test(m); // a line of words is a message as a whole
  const out: Piece[] = [];
  const add = (text: string, kind: Piece['kind'] = plain ? 'msg' : undefined) => { if (text) out.push(kind ? { text, kind } : { text }); };
  let at = 0;
  for (const found of m.matchAll(TOKEN)) {
    const [name, text] = Object.entries(found.groups ?? {}).find(([, v]) => v !== undefined) as [string, string];
    add(m.slice(at, found.index));
    if (name === 'status') add(text, text >= '500' ? 'err' : text >= '400' ? 'warn' : 'ok');
    else if (name === 'str') add(text);
    else add(text, name === 'key' ? (plain ? 'msg' : 'dim') : (name as Piece['kind']));
    at = found.index + text.length;
  }
  add(m.slice(at));
  return out;
}
