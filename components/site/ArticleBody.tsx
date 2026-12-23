import React from 'react';
import Image from 'next/image';
import type { Doc, DocNode, Mark } from '@/app/lib/content';
import { safeHref } from '@/app/lib/content';

/**
 * Renders an article document as React elements. Only the node types listed
 * in lib/content.ts exist, so there is no raw HTML anywhere.
 */

function applyMarks(text: React.ReactNode, marks: Mark[] | undefined, key: string): React.ReactNode {
  if (!marks) return text;
  return marks.reduce<React.ReactNode>((child, mark, i) => {
    const k = `${key}-${i}`;
    switch (mark.type) {
      case 'bold': return <strong key={k} className="font-semibold text-ink">{child}</strong>;
      case 'italic': return <em key={k}>{child}</em>;
      case 'underline': return <u key={k} className="underline-offset-4">{child}</u>;
      case 'strike': return <s key={k}>{child}</s>;
      case 'code': return <code key={k} className="rounded bg-mist px-1.5 py-0.5 text-[0.9em]">{child}</code>;
      case 'link': {
        const href = safeHref(mark.attrs?.href);
        if (!href) return child;
        const external = !href.startsWith('/');
        return (
          <a
            key={k}
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand transition-colors"
          >
            {child}
          </a>
        );
      }
      default: return child;
    }
  }, text);
}

function inline(nodes: DocNode[] | undefined, key: string): React.ReactNode[] {
  return (nodes ?? []).map((n, i) => {
    const k = `${key}.${i}`;
    if (n.type === 'text') return <React.Fragment key={k}>{applyMarks(n.text, n.marks, k)}</React.Fragment>;
    if (n.type === 'hardBreak') return <br key={k} />;
    return null;
  });
}

function Figure({ node, k }: { node: Extract<DocNode, { type: 'figure' }>; k: string }) {
  const a = node.attrs;
  return (
    <figure key={k} className="my-10 md:my-12">
      <div className="overflow-hidden rounded-xl bg-mist">
        <Image
          src={`/api/media/${a.mediaId}`}
          alt={a.alt}
          width={a.width}
          height={a.height}
          sizes="(min-width: 768px) 720px, 100vw"
          className="h-auto w-full"
        />
      </div>
      {(a.caption || a.credit) && (
        <figcaption className="mt-3 text-[14px] leading-relaxed text-gray-600">
          {a.caption}
          {a.caption && a.credit && ' '}
          {a.credit && (
            <span className="text-gray-500">
              Photo:{' '}
              {safeHref(a.creditUrl) ? (
                <a href={a.creditUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
                  {a.credit}
                </a>
              ) : (
                a.credit
              )}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

function block(n: DocNode, k: string): React.ReactNode {
  switch (n.type) {
    case 'paragraph':
      if (!n.content?.length) return null;
      return <p key={k} className="my-6 text-[17px] md:text-[18px] leading-[1.8] text-gray-800">{inline(n.content, k)}</p>;
    case 'heading':
      return n.attrs.level === 2 ? (
        <h2 key={k} className="mt-12 mb-4 font-display text-[1.5rem] md:text-[1.75rem] leading-snug text-ink">
          {inline(n.content, k)}
        </h2>
      ) : (
        <h3 key={k} className="mt-10 mb-3 font-display text-[1.2rem] md:text-[1.3rem] leading-snug text-ink">
          {inline(n.content, k)}
        </h3>
      );
    case 'bulletList':
      return <ul key={k} className="my-6 list-disc space-y-2 pl-6 text-[17px] md:text-[18px] leading-[1.75] text-gray-800 marker:text-brand">{n.content.map((c, i) => block(c, `${k}.${i}`))}</ul>;
    case 'orderedList':
      return <ol key={k} start={n.attrs?.start ?? 1} className="my-6 list-decimal space-y-2 pl-6 text-[17px] md:text-[18px] leading-[1.75] text-gray-800 marker:font-semibold marker:text-brand">{n.content.map((c, i) => block(c, `${k}.${i}`))}</ol>;
    case 'listItem':
      return (
        <li key={k} className="pl-1 [&>p]:my-0">
          {n.content.map((c, i) => block(c, `${k}.${i}`))}
        </li>
      );
    case 'blockquote':
      return (
        <blockquote key={k} className="my-10 border-l-[3px] border-brand pl-6 md:pl-8 [&_p]:my-3 [&_p]:font-display [&_p]:text-[1.3rem] md:[&_p]:text-[1.5rem] [&_p]:font-medium [&_p]:leading-snug [&_p]:tracking-display [&_p]:text-ink">
          {n.content.map((c, i) => block(c, `${k}.${i}`))}
        </blockquote>
      );
    case 'horizontalRule':
      return <hr key={k} className="my-12 mx-auto w-24 border-t-2 border-gray-200" />;
    case 'figure':
      return <Figure key={k} node={n} k={k} />;
    default:
      return null;
  }
}

export default function ArticleBody({ doc }: { doc: Doc }) {
  return <div className="article-body">{doc.content.map((n, i) => block(n, `b${i}`))}</div>;
}
