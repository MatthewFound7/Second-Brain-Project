"use client";

import { EditorContent, useEditor } from "@tiptap/react";

import { createDocumentExtensions } from "@/lib/editor-extensions";
import type { PageContent } from "@/lib/types";

type TiptapRendererProps = {
  content: PageContent;
};

export function TiptapRenderer({
  content,
}: TiptapRendererProps): React.ReactElement {
  const editor = useEditor({
    immediatelyRender: false,

    editable: false,

    extensions: createDocumentExtensions(false),

    content,

    editorProps: {
      attributes: {
        class: "document-viewer outline-none",
      },
    },
  });

  return <EditorContent editor={editor} />;
}