import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';

type EditorProps = {
  content: string;
  onChange: (content: string) => void;
};

// Convert plain text with \n\n separators to HTML paragraphs
function textToHtml(text: string): string {
  if (!text) return '';
  const paragraphs = text.split('\n\n').filter(Boolean);
  return paragraphs.map((p) => `<p>${p}</p>`).join('');
}

export function Editor({ content, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder:
          'Start writing your novel here...\n\nOr play Falling Words to generate content!',
      }),
    ],
    content: textToHtml(content),
    onUpdate: ({ editor }) => {
      onChange(editor.getText());
    },
    editorProps: {
      attributes: {
        style: `
          padding: 48px;
          font-family: 'Georgia', 'Palatino', serif;
          font-size: 18px;
          line-height: 1.8;
          color: #e5e5e5;
          outline: none;
          max-width: 800px;
          margin: 0 auto;
        `,
      },
    },
  });

  // Update editor content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getText()) {
      editor.commands.setContent(textToHtml(content));
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  const wordCount = editor.state.doc.textContent
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#1a1a1a',
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          padding: '12px 24px',
          borderBottom: '1px solid #333',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          background: '#222',
        }}
      >
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          style={{
            padding: '6px 12px',
            background: editor.isActive('bold') ? '#3b82f6' : '#333',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          B
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          style={{
            padding: '6px 12px',
            background: editor.isActive('italic') ? '#3b82f6' : '#333',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
            fontStyle: 'italic',
          }}
        >
          I
        </button>
        <div
          style={{
            marginLeft: 'auto',
            fontSize: 13,
            opacity: 0.9,
            color: '#fff',
          }}
        >
          {wordCount} words
        </div>
      </div>

      {/* Editor */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          background: '#1a1a1a',
        }}
      >
        <EditorContent editor={editor} />
      </div>

      <style>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #666;
          pointer-events: none;
          height: 0;
        }
        
        .ProseMirror:focus {
          outline: none;
        }

        .ProseMirror p {
          margin: 0 0 1em 0;
        }

        .ProseMirror strong {
          font-weight: 700;
        }

        .ProseMirror em {
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
