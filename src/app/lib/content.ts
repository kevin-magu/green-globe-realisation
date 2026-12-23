/**
 * The article body format: a small, fixed subset of the Tiptap (ProseMirror)
 * JSON document. The editor produces it, `sanitizeDoc` cleans whatever the
 * browser sends before it is stored, and ArticleBody renders it with React.
 * Nothing outside this list survives, so stored articles can never carry
 * scripts or raw HTML.
 */

export type MarkType = 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'link';

export interface Mark {
  type: MarkType;
  attrs?: { href: string };
}

export interface FigureAttrs {
  mediaId: string;
  alt: string;
  caption: string;
  credit: string;
  creditUrl: string;
  width: number;
  height: number;
}

export type DocNode =
  | { type: 'doc'; content: DocNode[] }
  | { type: 'paragraph'; content?: DocNode[] }
  | { type: 'heading'; attrs: { level: 2 | 3 }; content?: DocNode[] }
  | { type: 'text'; text: string; marks?: Mark[] }
  | { type: 'hardBreak' }
  | { type: 'bulletList'; content: DocNode[] }
  | { type: 'orderedList'; attrs?: { start: number }; content: DocNode[] }
  | { type: 'listItem'; content: DocNode[] }
  | { type: 'blockquote'; content: DocNode[] }
  | { type: 'horizontalRule' }
  | { type: 'figure'; attrs: FigureAttrs };

export type Doc = { type: 'doc'; content: DocNode[] };

export const EMPTY_DOC: Doc = { type: 'doc', content: [] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Links may point to the web, to an email address or to a page on this site. */
export function safeHref(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const href = raw.trim();
  if (!href || href.length > 2000) return null;
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  try {
    const url = new URL(href);
    if (url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'mailto:') return url.toString();
  } catch {
    // not a URL
  }
  return null;
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

function cleanMarks(marks: unknown): Mark[] | undefined {
  if (!Array.isArray(marks)) return undefined;
  const out: Mark[] = [];
  for (const m of marks) {
    if (!m || typeof m !== 'object') continue;
    const type = (m as { type?: unknown }).type;
    if (type === 'link') {
      const href = safeHref((m as { attrs?: { href?: unknown } }).attrs?.href);
      if (href) out.push({ type: 'link', attrs: { href } });
    } else if (type === 'bold' || type === 'italic' || type === 'underline' || type === 'strike' || type === 'code') {
      if (!out.some(x => x.type === type)) out.push({ type });
    }
  }
  return out.length ? out : undefined;
}

const INLINE_PARENTS = new Set(['paragraph', 'heading']);

function cleanChildren(content: unknown, parent: string, depth: number): DocNode[] {
  if (!Array.isArray(content) || depth > 12) return [];
  const out: DocNode[] = [];
  for (const child of content.slice(0, 5000)) {
    const node = cleanNode(child, parent, depth + 1);
    if (node) out.push(node);
  }
  return out;
}

function cleanNode(raw: unknown, parent: string, depth: number): DocNode | null {
  if (!raw || typeof raw !== 'object') return null;
  const n = raw as { type?: unknown; attrs?: Record<string, unknown>; content?: unknown; text?: unknown; marks?: unknown };
  const inline = INLINE_PARENTS.has(parent);

  switch (n.type) {
    case 'text': {
      if (!inline) return null;
      const text = str(n.text, 20000);
      if (!text) return null;
      const marks = cleanMarks(n.marks);
      return marks ? { type: 'text', text, marks } : { type: 'text', text };
    }
    case 'hardBreak':
      return inline ? { type: 'hardBreak' } : null;
    case 'paragraph':
      if (inline) return null;
      return { type: 'paragraph', content: cleanChildren(n.content, 'paragraph', depth) };
    case 'heading': {
      if (parent !== 'doc') return null;
      const level = n.attrs?.level === 3 ? 3 : 2;
      return { type: 'heading', attrs: { level }, content: cleanChildren(n.content, 'heading', depth) };
    }
    case 'bulletList':
    case 'orderedList': {
      if (inline) return null;
      const items = cleanChildren(n.content, 'list', depth).filter(c => c.type === 'listItem');
      if (!items.length) return null;
      if (n.type === 'bulletList') return { type: 'bulletList', content: items };
      const start = Number(n.attrs?.start);
      return { type: 'orderedList', attrs: { start: Number.isInteger(start) && start > 0 ? start : 1 }, content: items };
    }
    case 'listItem': {
      if (parent !== 'list') return null;
      const content = cleanChildren(n.content, 'listItem', depth);
      return content.length ? { type: 'listItem', content } : null;
    }
    case 'blockquote': {
      if (inline) return null;
      const content = cleanChildren(n.content, 'blockquote', depth);
      return content.length ? { type: 'blockquote', content } : null;
    }
    case 'horizontalRule':
      return parent === 'doc' ? { type: 'horizontalRule' } : null;
    case 'figure': {
      if (parent !== 'doc') return null;
      const a = n.attrs ?? {};
      const mediaId = str(a.mediaId, 36);
      if (!UUID.test(mediaId)) return null;
      const width = Math.max(1, Math.min(10000, Math.round(Number(a.width) || 1600)));
      const height = Math.max(1, Math.min(10000, Math.round(Number(a.height) || 900)));
      return {
        type: 'figure',
        attrs: {
          mediaId,
          alt: str(a.alt, 300),
          caption: str(a.caption, 400),
          credit: str(a.credit, 200),
          creditUrl: safeHref(a.creditUrl) ?? '',
          width,
          height,
        },
      };
    }
    default:
      return null;
  }
}

export function sanitizeDoc(raw: unknown): Doc {
  if (!raw || typeof raw !== 'object' || (raw as { type?: unknown }).type !== 'doc') return EMPTY_DOC;
  return { type: 'doc', content: cleanChildren((raw as { content?: unknown }).content, 'doc', 0) };
}

/** Plain text of the article, one block per line. Used for search, word count and previews. */
export function docToText(doc: Doc): string {
  const lines: string[] = [];
  const inline = (nodes: DocNode[] | undefined): string =>
    (nodes ?? []).map(n => (n.type === 'text' ? n.text : n.type === 'hardBreak' ? ' ' : '')).join('');
  const walk = (nodes: DocNode[]) => {
    for (const n of nodes) {
      if (n.type === 'paragraph' || n.type === 'heading') lines.push(inline(n.content));
      else if (n.type === 'figure') lines.push(n.attrs.caption);
      else if ('content' in n && Array.isArray(n.content)) walk(n.content);
    }
  };
  walk(doc.content);
  return lines.filter(Boolean).join('\n');
}

export function countWords(text: string): number {
  const m = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu);
  return m ? m.length : 0;
}

/** Reading time at about 230 words a minute, never less than one minute. */
export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / 230));
}

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');
}
