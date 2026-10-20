/**
 * Repairs the JSON mistakes language models make inside long strings:
 *  - a raw line break or tab inside a string becomes \n / \t;
 *  - a double quote that is part of the text (not the end of the string) is escaped: a quote closes a string only
 *    when the next non-space character is JSON punctuation (, : } ]);
 *  - trailing commas before } or ] are dropped, and a missing comma between two strings or between a } or ]
 *    and the next string/object is inserted.
 * Valid JSON passes through unchanged.
 */
export function repairJson(text: string): string {
  let out = '';
  let inString = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i] as string;
    if (!inString) {
      if (ch === '"') {
        // a string starting right after a closing quote/brace/bracket with only whitespace between: a comma is missing
        const before = out.replace(/\s+$/, '');
        const last = before[before.length - 1];
        if (last === '"' || last === '}' || last === ']') out = `${before},${out.slice(before.length)}`;
        inString = true;
      } else if (ch === '{') {
        const before = out.replace(/\s+$/, '');
        const last = before[before.length - 1];
        if (last === '}' || last === ']' || last === '"') out = `${before},${out.slice(before.length)}`;
      }
      out += ch;
      continue;
    }
    if (ch === '\\') {
      out += ch + (text[i + 1] ?? '');
      i += 1;
    } else if (ch === '"') {
      const next = text.slice(i + 1).match(/^\s*(.)/)?.[1];
      // `{` or `"` after the quote means the model forgot a comma between two items: close the string here.
      if (next === undefined || ',:}]'.includes(next)) {
        inString = false;
        out += ch;
      } else if ((next === '{' || next === '"') && /^\s*\n/.test(text.slice(i + 1))) {
        inString = false;
        out += ch;
      } else {
        out += '\\"';
      }
    } else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '';
    else if (ch === '\t') out += '\\t';
    else out += ch;
  }
  return out.replace(/,(\s*[}\]])/g, '$1');
}
