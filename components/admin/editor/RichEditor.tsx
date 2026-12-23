'use client';

import { useState } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extensions';
import {
  Bold, Italic, Underline, Strikethrough, Heading2, Heading3, Pilcrow, List, ListOrdered, Quote,
  Minus, ImagePlus, Link2, Unlink, Undo2, Redo2, RemoveFormatting,
} from 'lucide-react';
import { Figure } from './FigureNode';
import ImageDialog from './ImageDialog';
import Modal from '../Modal';
import { Field, inputClass, primaryButton, secondaryButton } from '../ui';
import { safeHref, type Doc } from '@/app/lib/content';

interface Props {
  initial: Doc;
  onChange: (doc: Doc) => void;
  /** Distance from the top of the window the toolbar sticks at. */
  stickyTop: number;
  editable?: boolean;
}

function ToolButton({
  label, active = false, disabled = false, onClick, children,
}: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={e => e.preventDefault()}
      onClick={onClick}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors disabled:opacity-35 ${
        active ? 'bg-brand text-white' : 'text-gray-700 hover:bg-mist hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-6 w-px shrink-0 bg-gray-200" aria-hidden />;

function Toolbar({ editor, onImage, onLink }: { editor: Editor; onImage: () => void; onLink: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      p: e.isActive('paragraph'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      link: e.isActive('link'),
      ul: e.isActive('bulletList'),
      ol: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const i = 'h-[18px] w-[18px]';
  return (
    <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 overflow-x-auto px-2 py-1.5 no-scrollbar">
      <ToolButton label="Undo (Ctrl+Z)" disabled={!s.canUndo} onClick={() => c().undo().run()}><Undo2 className={i} /></ToolButton>
      <ToolButton label="Redo (Ctrl+Shift+Z)" disabled={!s.canRedo} onClick={() => c().redo().run()}><Redo2 className={i} /></ToolButton>
      <Divider />
      <ToolButton label="Paragraph" active={s.p} onClick={() => c().setParagraph().run()}><Pilcrow className={i} /></ToolButton>
      <ToolButton label="Heading" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}><Heading2 className={i} /></ToolButton>
      <ToolButton label="Subheading" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}><Heading3 className={i} /></ToolButton>
      <Divider />
      <ToolButton label="Bold (Ctrl+B)" active={s.bold} onClick={() => c().toggleBold().run()}><Bold className={i} /></ToolButton>
      <ToolButton label="Italic (Ctrl+I)" active={s.italic} onClick={() => c().toggleItalic().run()}><Italic className={i} /></ToolButton>
      <ToolButton label="Underline (Ctrl+U)" active={s.underline} onClick={() => c().toggleUnderline().run()}><Underline className={i} /></ToolButton>
      <ToolButton label="Strikethrough" active={s.strike} onClick={() => c().toggleStrike().run()}><Strikethrough className={i} /></ToolButton>
      <Divider />
      <ToolButton label={s.link ? 'Edit link (Ctrl+K)' : 'Add link (Ctrl+K)'} active={s.link} onClick={onLink}><Link2 className={i} /></ToolButton>
      {s.link && <ToolButton label="Remove link" onClick={() => c().extendMarkRange('link').unsetLink().run()}><Unlink className={i} /></ToolButton>}
      <Divider />
      <ToolButton label="Bulleted list" active={s.ul} onClick={() => c().toggleBulletList().run()}><List className={i} /></ToolButton>
      <ToolButton label="Numbered list" active={s.ol} onClick={() => c().toggleOrderedList().run()}><ListOrdered className={i} /></ToolButton>
      <ToolButton label="Quote" active={s.quote} onClick={() => c().toggleBlockquote().run()}><Quote className={i} /></ToolButton>
      <ToolButton label="Divider line" onClick={() => c().setHorizontalRule().run()}><Minus className={i} /></ToolButton>
      <Divider />
      <ToolButton label="Insert photo" onClick={onImage}><ImagePlus className={i} /></ToolButton>
      <ToolButton label="Clear formatting" onClick={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting className={i} /></ToolButton>
    </div>
  );
}

export default function RichEditor({ initial, onChange, stickyTop, editable = true }: Props) {
  const [imageOpen, setImageOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        code: false,
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
          defaultProtocol: 'https',
          protocols: ['http', 'https', 'mailto'],
          isAllowedUri: url => safeHref(url) !== null,
          HTMLAttributes: { rel: 'noopener noreferrer', target: null },
        },
      }),
      Placeholder.configure({ placeholder: 'Write the story. Use the toolbar for headings, quotes, lists and photos.' }),
      Figure,
    ],
    content: initial,
    editorProps: {
      attributes: {
        class: 'ggr-prose min-h-[50vh] px-5 py-6 outline-none md:px-8 md:py-8',
        spellcheck: 'true',
        'aria-label': 'Story text',
      },
      handleKeyDown: (_view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          openLink();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON() as Doc),
  });

  function openLink() {
    if (!editor) return;
    setLinkValue((editor.getAttributes('link').href as string | undefined) ?? '');
    setLinkError(null);
    setLinkOpen(true);
  }

  const applyLink = () => {
    if (!editor) return;
    const raw = linkValue.trim();
    if (!raw) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setLinkOpen(false);
      return;
    }
    const withProtocol = /^(https?:|mailto:|\/)/i.test(raw) ? raw : `https://${raw}`;
    const href = safeHref(withProtocol);
    if (!href) { setLinkError('Enter a web address such as https://www.unep.org'); return; }
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive('link')) {
      editor.chain().focus().insertContent({ type: 'text', text: raw, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setLinkOpen(false);
  };

  return (
    <div className="ggr-editor">
      <div className="sticky z-20 border-y border-gray-200 bg-white/95 backdrop-blur" style={{ top: stickyTop }}>
        {editor ? <Toolbar editor={editor} onImage={() => setImageOpen(true)} onLink={openLink} /> : <div className="h-12" />}
      </div>
      <EditorContent editor={editor} />

      <ImageDialog
        open={imageOpen}
        title="Insert a photo"
        onClose={() => setImageOpen(false)}
        onDone={choice => {
          editor?.chain().focus().insertFigure({
            mediaId: choice.media.id,
            alt: choice.alt,
            caption: choice.caption,
            credit: choice.credit,
            creditUrl: choice.creditUrl,
            width: choice.media.width,
            height: choice.media.height,
          }).run();
          setImageOpen(false);
        }}
      />

      <Modal
        open={linkOpen}
        title={editor?.isActive('link') ? 'Edit link' : 'Add a link'}
        onClose={() => setLinkOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setLinkOpen(false)} className={secondaryButton}>Cancel</button>
            <button type="button" onClick={applyLink} className={primaryButton}>{linkValue.trim() ? 'Apply link' : 'Remove link'}</button>
          </>
        }
      >
        <form onSubmit={e => { e.preventDefault(); applyLink(); }}>
          <Field label="Web address" htmlFor="link-url" hint="Links to other sites open in a new tab for readers.">
            <input
              id="link-url"
              type="text"
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              value={linkValue}
              onChange={e => setLinkValue(e.target.value)}
              className={inputClass}
            />
          </Field>
          {linkError && <p role="alert" className="mt-3 text-[14px] text-red-700">{linkError}</p>}
        </form>
      </Modal>
    </div>
  );
}
