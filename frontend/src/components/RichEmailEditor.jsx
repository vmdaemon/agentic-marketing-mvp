import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import { useEffect, useMemo, useState } from 'react'

function ToolbarButton({ onClick, active, disabled, children, title }) {
  const base =
    'rounded-lg border border-[rgba(255,255,255,0.1)] px-2.5 py-1 text-xs font-medium transition ' +
    'focus:outline-none focus:ring-2 focus:ring-[rgba(0,200,5,0.35)]'
  const cls = disabled
    ? 'opacity-40'
    : active
      ? 'bg-[rgba(0,200,5,0.2)] text-white border-[rgba(0,200,5,0.35)]'
      : 'bg-[rgba(12,24,38,0.5)] text-[rgba(233,240,245,0.8)] hover:bg-[rgba(12,24,38,0.7)]'
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${cls}`}
    >
      {children}
    </button>
  )
}

export default function RichEmailEditor({ valueHtml, onChangeHtml }) {
  const [imageUrl, setImageUrl] = useState('')
  const [linkUrl, setLinkUrl] = useState('')

  const extensions = useMemo(
    () => [
      StarterKit,
      Image.configure({ inline: false, allowBase64: true }),
      Link.configure({
        openOnClick: false,
        linkOnPaste: true,
        autolink: true,
      }),
    ],
    []
  )

  const editor = useEditor({
    extensions,
    content: valueHtml || '<p></p>',
    editorProps: {
      attributes: {
        class:
          'prose prose-invert max-w-none focus:outline-none ' +
          'min-h-[220px] px-3 py-2 text-[rgba(233,240,245,0.88)] ' +
          '[&_*]:text-[rgba(233,240,245,0.88)] [&_a]:text-[var(--lp-accent)] [&_a]:underline ' +
          '[&_.ProseMirror]:text-[rgba(233,240,245,0.88)]',
      },
    },
    onUpdate({ editor: ed }) {
      onChangeHtml?.(ed.getHTML())
    },
  })

  // Keep external changes in sync (e.g. selecting a different campaign)
  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    const next = valueHtml || '<p></p>'
    if (current !== next) editor.commands.setContent(next, false)
  }, [valueHtml, editor])

  function addImageFromUrl() {
    if (!editor) return
    const url = imageUrl.trim()
    if (!url) return
    editor.chain().focus().setImage({ src: url, alt: 'Campaign image' }).run()
    setImageUrl('')
  }

  async function addImageFromFile(file) {
    if (!editor) return
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result || '')
      if (!src) return
      editor.chain().focus().setImage({ src, alt: file.name || 'Image' }).run()
    }
    reader.readAsDataURL(file)
  }

  function applyLink() {
    if (!editor) return
    const url = linkUrl.trim()
    if (!url) return
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    setLinkUrl('')
  }

  function clearLink() {
    if (!editor) return
    editor.chain().focus().unsetLink().run()
  }

  return (
    <div className="rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(10,20,32,0.85)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(255,255,255,0.05)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <ToolbarButton
            title="Bold"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            active={!!editor?.isActive('bold')}
          >
            Bold
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            active={!!editor?.isActive('italic')}
          >
            Italic
          </ToolbarButton>
          <ToolbarButton
            title="Heading"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            active={!!editor?.isActive('heading', { level: 2 })}
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            title="Bulleted list"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            active={!!editor?.isActive('bulletList')}
          >
            • List
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            active={!!editor?.isActive('orderedList')}
          >
            1. List
          </ToolbarButton>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer rounded-lg border border-[rgba(255,255,255,0.1)] bg-[rgba(12,24,38,0.6)] px-2 py-1 text-xs font-medium text-[rgba(233,240,245,0.8)] hover:bg-[rgba(12,24,38,0.75)]">
            Upload image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => addImageFromFile(e.target.files?.[0])}
            />
          </label>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL"
            className="w-48 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.8)] px-2 py-1 text-xs text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
          />
          <button
            type="button"
            onClick={addImageFromUrl}
            className="pill-button px-3 py-1 text-xs font-semibold"
          >
            Insert
          </button>
        </div>
      </div>

      <div className="border-b border-[rgba(255,255,255,0.05)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-64 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(16,30,48,0.8)] px-2 py-1 text-xs text-[rgba(233,240,245,0.85)] placeholder:text-[rgba(233,240,245,0.4)] focus:border-[rgba(0,200,5,0.4)] focus:outline-none"
          />
          <button
            type="button"
            onClick={applyLink}
            className="rounded-lg border border-[rgba(255,255,255,0.12)] px-2 py-1 text-xs text-[rgba(233,240,245,0.78)] hover:border-[rgba(0,200,5,0.4)] hover:text-white"
          >
            Add link
          </button>
          <button
            type="button"
            onClick={clearLink}
            className="rounded-lg border border-[rgba(255,255,255,0.12)] px-2 py-1 text-xs text-[rgba(233,240,245,0.78)] hover:border-[rgba(255,95,122,0.4)] hover:text-[#ff5f7a]"
          >
            Remove link
          </button>
          <div className="ml-auto text-xs text-[rgba(233,240,245,0.55)]">Email body is stored as HTML</div>
        </div>
      </div>

      <EditorContent editor={editor} />

      <div className="border-t border-[rgba(255,255,255,0.05)] bg-[rgba(12,24,38,0.55)] px-3 py-2 text-xs text-[rgba(233,240,245,0.55)]">
        Tip: Keep images small. Some email clients block remote images by default.
      </div>
    </div>
  )
}
