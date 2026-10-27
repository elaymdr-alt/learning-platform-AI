/**
 * Builds each course's dataset: sparse, shallow git clones of the official sources, then
 * cleaned, heading-aware chunks with a citation URL, written to data/academy/<course>/chunks.jsonl.
 * Run: npx tsx scripts/academy/fetch.mts [course ...]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { allCourses } from './extra-catalog.mjs';

const ROOT = 'data/academy';
const EXT = /\.(md|mdx|rst|sgml|txt|asc|adoc)$/i;
const EXTS = ['md', 'mdx', 'rst', 'sgml', 'asc', 'adoc'];
const MAX = 1800;

export interface Chunk {
  readonly id: string;
  readonly course: string;
  readonly title: string;
  readonly text: string;
  readonly url: string;
}

/** git with retries: large sparse fetches from GitHub sometimes drop mid-transfer. */
function git(args: string[], cwd?: string): void {
  for (let attempt = 1; ; attempt += 1) {
    try {
      execFileSync('git', ['-c', 'core.longpaths=true', ...args], { cwd, stdio: 'ignore' });
      return;
    } catch (error) {
      if (attempt >= 4) throw error;
    }
  }
}

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules' || name.startsWith('translations')) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...files(full));
    else if (EXT.test(name) && st.size < 400_000) out.push(full);
  }
  return out;
}

/** Strips front matter, JSX/HTML tags, image links and SGML markup; keeps code fences. */
function clean(raw: string): string {
  // Git on Windows checks files out with CRLF; every split below assumes LF.
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/^---[\s\S]*?\n---\n/, '')
    .replace(/^import .*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<\/?(?!-)[a-zA-Z][^>]{0,300}>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Splits on headings, then packs paragraphs into chunks of at most MAX characters. */
function chunk(text: string, fallbackTitle: string): { title: string; text: string }[] {
  const out: { title: string; text: string }[] = [];
  let title = fallbackTitle;
  let buffer = '';
  const flush = (): void => {
    if (buffer.trim().length > 120) out.push({ title, text: buffer.trim() });
    buffer = '';
  };
  for (const block of text.split(/\n\n/)) {
    const heading = /^#{1,4}\s+(.+)$/m.exec(block) ?? /^(.+)\n[=\-~^]{3,}\s*$/m.exec(block);
    if (heading !== null && block.length < 200) {
      flush();
      title = (heading[1] as string).trim();
      continue;
    }
    if (buffer.length + block.length > MAX) flush();
    buffer += `${block}\n\n`;
  }
  flush();
  return out;
}

const only = process.argv.slice(2);
for (const course of allCourses()) {
  if (only.length > 0 && !only.includes(course.id)) continue;
  const dir = join(ROOT, course.id);
  mkdirSync(join(dir, 'src'), { recursive: true });
  const chunks: Chunk[] = [];

  for (const source of course.sources) {
    const target = join(dir, 'src', source.repo.replace('/', '__'));
    // A source counts as fetched only when its marker exists; a half-finished clone is redone.
    const marker = join(target, '.lpa-fetched');
    if (!existsSync(marker)) {
      process.stdout.write(`  cloning ${source.repo}... `);
      const patterns = source.paths.flatMap((p) =>
        EXT.test(p) ? [`/${p}`] : EXTS.map((ext) => `/${p}/**/*.${ext}`),
      );
      let ok = false;
      for (let attempt = 1; attempt <= 4 && !ok; attempt += 1) {
        try {
          rmSync(target, { recursive: true, force: true });
          git(['clone', '--depth', '1', '--filter=blob:none', '--sparse', `https://github.com/${source.repo}.git`, target]);
          git(['sparse-checkout', 'set', '--no-cone', ...patterns, '!/**/translations/**', '!/**/translated_images/**'], target);
          writeFileSync(marker, new Date().toISOString());
          ok = true;
        } catch {
          process.stdout.write(`retry ${attempt}... `);
        }
      }
      console.log(ok ? 'ok' : 'FAILED');
      if (!ok) continue;
    }
    const excluded = source.exclude ?? [];
    const found = files(target).filter((f) => !excluded.some((x) => `/${relative(target, f).replace(/\\/g, '/')}`.includes(x)));
    if (found.length === 0) {
      console.log(`  EMPTY SOURCE: ${source.repo} (${source.paths.join(', ')}) — fix the paths in catalog.ts`);
      rmSync(marker, { force: true });
      process.exitCode = 1;
    }
    for (const file of found) {
      const rel = relative(target, file).replace(/\\/g, '/');
      const name = rel.split('/').slice(-2).join(' / ').replace(EXT, '');
      chunk(clean(readFileSync(file, 'utf8')), name).forEach((c, i) => {
        chunks.push({ id: `${course.id}:${rel}#${i}`, course: course.id, title: c.title, text: c.text, url: `${source.web}/${rel}` });
      });
    }
  }
  writeFileSync(join(dir, 'chunks.jsonl'), chunks.map((c) => JSON.stringify(c)).join('\n'), 'utf8');
  console.log(`${course.id}: ${chunks.length} chunks`);
}
