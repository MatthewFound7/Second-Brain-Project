import { getSchema } from "@tiptap/core";

import { createDocumentExtensions } from "@/lib/editor-extensions";
import type { PageContent } from "@/lib/types";

const documentSchema = getSchema(createDocumentExtensions());

export function createEmptyPageContent(): PageContent {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
      },
    ],
  };
}

export function isPageContent(value: unknown): value is PageContent {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    value.type !== "doc" ||
    !("content" in value) ||
    !Array.isArray(value.content) ||
    value.content.length === 0
  ) {
    return false;
  }

  try {
    const document = documentSchema.nodeFromJSON(value);

    document.check();

    return true;
  } catch {
    return false;
  }
}