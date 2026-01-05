import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useTheme } from '../contexts/ThemeContext';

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
  const { theme } = useTheme();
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
          color: ${theme.colors.text};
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
        background: theme.colors.backgroundSecondary,
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          padding: '12px 24px',
          borderBottom: `1px solid ${theme.colors.border}`,
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          background: theme.colors.backgroundTertiary,
        }}
      >
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          style={{
            padding: '6px 12px',
            background: editor.isActive('bold')
              ? theme.colors.primary
              : theme.colors.border,
            color: theme.colors.text,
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
            background: editor.isActive('italic')
              ? theme.colors.primary
              : theme.colors.border,
            color: theme.colors.text,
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
            color: theme.colors.text,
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
          background: theme.colors.backgroundSecondary,
        }}
      >
        <EditorContent editor={editor} />
      </div>

      <style>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: ${theme.colors.textTertiary};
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
