'use client';

import { useState } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer, type ReactNodeViewProps } from '@tiptap/react';
import { Pencil, Trash2 } from 'lucide-react';
import ImageDialog from './ImageDialog';
import type { FigureAttrs } from '@/app/lib/content';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    figure: { insertFigure: (attrs: FigureAttrs) => ReturnType };
  }
}

function FigureView({ node, updateAttributes, deleteNode, selected }: ReactNodeViewProps) {
  const a = node.attrs as FigureAttrs;
  const [editing, setEditing] = useState(false);
  return (
    <NodeViewWrapper className="my-8" data-drag-handle>
      <figure className={`group relative rounded-xl ${selected ? 'ring-2 ring-brand ring-offset-4' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/media/${a.mediaId}`} alt={a.alt} className="w-full rounded-xl bg-mist" draggable={false} />
        <figcaption className="mt-2.5 text-[14px] leading-relaxed text-gray-600">
          {a.caption}
          {a.caption && a.credit && ' '}
          {a.credit ? <span className="text-gray-500">Photo: {a.credit}</span> : <span className="font-semibold text-red-700">Add a photo credit</span>}
        </figcaption>
        <div className="absolute right-3 top-3 flex gap-1.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100" contentEditable={false}>
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-semibold text-ink shadow">
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button type="button" onClick={deleteNode} aria-label="Remove photo" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-700 shadow">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </figure>
      <ImageDialog
        open={editing}
        title="Edit photo"
        initial={{
          media: { id: a.mediaId, url: `/api/media/${a.mediaId}`, alt: a.alt, credit: a.credit, creditUrl: a.creditUrl, width: a.width, height: a.height, sizeBytes: 0, createdAt: '' },
          alt: a.alt, caption: a.caption, credit: a.credit, creditUrl: a.creditUrl,
        }}
        onClose={() => setEditing(false)}
        onDone={c => {
          updateAttributes({
            mediaId: c.media.id, alt: c.alt, caption: c.caption, credit: c.credit, creditUrl: c.creditUrl,
            width: c.media.width, height: c.media.height,
          });
          setEditing(false);
        }}
      />
    </NodeViewWrapper>
  );
}

const attr = (name: string, fallback: string | number) => ({
  default: fallback,
  parseHTML: (el: HTMLElement) => el.getAttribute(`data-${name}`) ?? fallback,
  renderHTML: (attrs: Record<string, unknown>) => ({ [`data-${name}`]: attrs[name.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] }),
});

export const Figure = Node.create({
  name: 'figure',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      mediaId: attr('media-id', ''),
      alt: attr('alt', ''),
      caption: attr('caption', ''),
      credit: attr('credit', ''),
      creditUrl: attr('credit-url', ''),
      width: attr('width', 1600),
      height: attr('height', 900),
    };
  },

  parseHTML() {
    return [{ tag: 'figure[data-media-id]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', mergeAttributes(HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(FigureView);
  },

  addCommands() {
    return {
      insertFigure:
        attrs =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    };
  },
});
