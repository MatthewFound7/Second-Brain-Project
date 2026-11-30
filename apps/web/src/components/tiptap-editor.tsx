"use client";

import { EditorContent, useEditor } from "@tiptap/react";

import { createDocumentExtensions } from "@/lib/editor-extensions";
import type { PageContent } from "@/lib/types";

type TiptapEditorProps = {
  content: PageContent;
  onChange: (content: PageContent) => void;
};

export function TiptapEditor({
  content,
  onChange,
}: TiptapEditorProps): React.ReactElement {
  const editor = useEditor({
    immediatelyRender: false,

    extensions: createDocumentExtensions(),

    content,

    editorProps: {
      attributes: {
        class: "document-editor min-h-[560px] w-full outline-none",
        "aria-label": "Page content",
      },
    },

    onUpdate({ editor }) {
      onChange(editor.getJSON());
    },
  });

  return <EditorContent editor={editor} />;
}