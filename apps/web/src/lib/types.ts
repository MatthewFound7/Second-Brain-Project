import type { JSONContent } from "@tiptap/core";

export type PageContent = JSONContent;

export type Page = {
  id: number;
  title: string;
  slug: string | null;
  is_public: boolean;
  content: PageContent;
};

export type PublicPage = {
  title: string;
  slug: string;
  content: PageContent;
};

export type PageCreate = {
  title?: string;
  content?: PageContent;
};

export type PageUpdate = {
  title?: string;
  slug?: string | null;
  is_public?: boolean;
  content?: PageContent;
};