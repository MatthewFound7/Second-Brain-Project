import { TiptapRenderer } from "@/components/tiptap-renderer";
import { isPageContent } from "@/lib/content";
import type { PageContent } from "@/lib/types";

type PublicPageRendererProps = {
  content: PageContent;
};

export function PublicPageRenderer({
  content,
}: PublicPageRendererProps): React.ReactElement {
  if (!isPageContent(content)) {
    return (
      <p role="alert" className="text-sm text-zinc-500">
        This document could not be displayed.
      </p>
    );
  }

  return (
    <article className="w-full">
      <TiptapRenderer content={content} />
    </article>
  );
}