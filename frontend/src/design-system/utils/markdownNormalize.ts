// Normalization helpers for AI-authored Markdown

// Turn lines that are only "N." into headings with the next non-empty line.
// Example: "2.\nProgram Types:" -> "## 2. Program Types:"
function mergeDanglingNumberHeadings(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(\d+)\.\s*$/);
    if (m) {
      // Skip any blank lines after "N."
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === "") j++;
      if (j < lines.length) {
        out.push(`## ${m[1]}. ${lines[j].trim()}`);
        i = j; // consume the heading text line
        continue;
      }
    }
    out.push(lines[i]);
  }
  return out.join("\n");
}

// Convert literal bullets (• ) to markdown list items (- )
// Many models emit U+2022; ReactMarkdown won't treat that as a list by default.
function normalizeBullets(md: string): string {
  return md.replace(/^\s*•\s+/gm, "- ");
}

export function normalizeMarkdown(md: string): string {
  // Order matters: fix bullets first, then headings.
  let s = normalizeBullets(md);
  s = mergeDanglingNumberHeadings(s);
  return s;
}
