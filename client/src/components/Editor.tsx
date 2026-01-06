import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useTheme } from '../contexts/ThemeContext';

type EditorProps = {
  content: string;
  onChange: (content: string) => void;
  saveStatus?: 'saved' | 'saving' | 'unsaved';
  onSave?: () => void;
};

// Convert plain text with \n\n separators to HTML paragraphs
function textToHtml(text: string): string {
  if (!text) return '';
  const paragraphs = text.split('\n\n').filter(Boolean);
  return paragraphs.map((p) => `<p>${p}</p>`).join('');
}

export function Editor({ content, onChange, saveStatus, onSave }: EditorProps) {
  const { theme } = useTheme();
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const previousContentLengthRef = useRef(0);
  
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

  // Auto-scroll to bottom when content is added
  useEffect(() => {
    if (editor && editorContainerRef.current) {
      const currentLength = editor.state.doc.textContent.length;
      if (currentLength > previousContentLengthRef.current) {
        // Content was added, scroll to bottom
        editorContainerRef.current.scrollTop = editorContainerRef.current.scrollHeight;
      }
      previousContentLengthRef.current = currentLength;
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
        
        {/* Save Status (inline with word count) */}
        {saveStatus && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: theme.colors.textSecondary,
              marginLeft: 'auto',
            }}
          >
            {saveStatus === 'saving' && (
              <>
                <span style={{ opacity: 0.7 }}>●</span>
                <span>Saving...</span>
              </>
            )}
            {saveStatus === 'unsaved' && (
              <>
                <span style={{ color: theme.colors.error }}>●</span>
                <span>Unsaved</span>
                {onSave && (
                  <button
                    onClick={onSave}
                    style={{
                      padding: '4px 10px',
                      background: theme.colors.primary,
                      color: theme.colors.text,
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                    title="Save now (Ctrl+S)"
                  >
                    Save
                  </button>
                )}
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <span style={{ color: theme.colors.success }}>●</span>
                <span>Saved</span>
              </>
            )}
          </div>
        )}
        
        <div
          style={{
            marginLeft: saveStatus ? 16 : 'auto',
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
        ref={editorContainerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          background: theme.colors.backgroundSecondary,
          minHeight: 0,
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
