"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[140px] w-full rounded-b-md bg-card px-3 py-2 text-sm focus:outline-none prose prose-sm max-w-none",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return <div className="h-[180px] rounded-md border border-border bg-card animate-pulse" />;
  }

  return (
    <div className="rounded-md border border-border bg-card shadow-xs">
      <div className="flex items-center gap-1 border-b border-border bg-zinc-50/70 px-2 py-1.5 rounded-t-md">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn(
            "p-1.5 rounded text-xs hover:bg-zinc-200/70",
            editor.isActive("bold") ? "bg-zinc-200 text-primary" : "text-muted-foreground"
          )}
          aria-label="Bold"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn(
            "p-1.5 rounded text-xs hover:bg-zinc-200/70",
            editor.isActive("italic") ? "bg-zinc-200 text-primary" : "text-muted-foreground"
          )}
          aria-label="Italic"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={cn(
            "p-1.5 rounded text-xs hover:bg-zinc-200/70",
            editor.isActive("bulletList") ? "bg-zinc-200 text-primary" : "text-muted-foreground"
          )}
          aria-label="Bullet list"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={cn(
            "p-1.5 rounded text-xs hover:bg-zinc-200/70",
            editor.isActive("orderedList") ? "bg-zinc-200 text-primary" : "text-muted-foreground"
          )}
          aria-label="Numbered list"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
