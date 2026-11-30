"use client";

import { useRef, useState } from "react";

import { TiptapEditor } from "@/components/tiptap-editor";
import { Button } from "@/components/ui/button";
import { isPageContent } from "@/lib/content";
import { normalizeSlug } from "@/lib/slug";
import type { Page, PageContent } from "@/lib/types";

type PageSavePayload = {
  title: string;
  slug: string | null;
  is_public: boolean;
  content: PageContent;
};

type PageEditorProps = {
  page: Page | null;
  isLoading: boolean;
  onDelete: () => Promise<void>;
  onSave: (payload: PageSavePayload) => Promise<void>;
};

type PageDraftProps = {
  page: Page;
  onDelete: () => Promise<void>;
  onSave: (payload: PageSavePayload) => Promise<void>;
};

type SaveStatus = "saved" | "dirty" | "saving" | "error";

const SAVE_STATUS_LABELS: Record<SaveStatus, string> = {
  saved: "Saved",
  dirty: "Unsaved changes",
  saving: "Saving...",
  error: "Save failed",
};

function PageDraft({
  page,
  onDelete,
  onSave,
}: PageDraftProps): React.ReactElement {
  const [title, setTitle] = useState<string>(page.title);

  const [slug, setSlug] = useState<string>(page.slug ?? "");

  const [isPublic, setIsPublic] = useState<boolean>(
    page.is_public,
  );

  const [content, setContent] = useState<PageContent>(
    page.content,
  );

  const [saveStatus, setSaveStatus] =
    useState<SaveStatus>("saved");

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  const revisionRef = useRef<number>(0);
  const isSavingRef = useRef<boolean>(false);

  function markDirty(): void {
    revisionRef.current += 1;

    setErrorMessage(null);

    setSaveStatus((currentStatus) =>
      currentStatus === "saving" ? "saving" : "dirty",
    );
  }

  function handleContentChange(nextContent: PageContent): void {
    setContent(nextContent);
    markDirty();
  }

  async function savePage(): Promise<void> {
    if (isSavingRef.current) {
      return;
    }

    const normalizedSlug = normalizeSlug(slug);

    if (isPublic && normalizedSlug === null) {
      setErrorMessage("A public page requires a slug.");
      setSaveStatus("error");
      return;
    }

    const savedRevision = revisionRef.current;

    isSavingRef.current = true;

    setSaveStatus("saving");
    setErrorMessage(null);

    try {
      await onSave({
        title,
        slug: normalizedSlug,
        is_public: isPublic,
        content,
      });

      if (revisionRef.current === savedRevision) {
        setSlug(normalizedSlug ?? "");
        setSaveStatus("saved");
      } else {
        setSaveStatus("dirty");
      }
    } catch (error) {
      setSaveStatus("error");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save this page.",
      );
    } finally {
      isSavingRef.current = false;
    }
  }

  async function handleDeleteClick(): Promise<void> {
    const confirmed = window.confirm(
      "Are you sure you want to delete this page?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await onDelete();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete this page.",
      );
    }
  }

  const publicUrl =
    page.is_public && page.slug
      ? `/p/${page.slug}`
      : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 sm:px-10">
      <input
        aria-label="Page title"
        value={title}
        maxLength={200}
        placeholder="Untitled"
        onChange={(event) => {
          setTitle(event.target.value);
          markDirty();
        }}
        className="
          w-full
          border-none
          bg-transparent
          text-4xl
          font-bold
          tracking-tight
          text-zinc-950
          outline-none
          placeholder:text-zinc-300
          sm:text-5xl
        "
      />

      <section
        className="
          mt-6
          flex
          flex-wrap
          items-center
          gap-3
          border-b
          border-zinc-200
          pb-5
          text-sm
          text-zinc-500
        "
      >
        <span
          aria-live="polite"
          className={
            saveStatus === "error"
              ? "text-red-600"
              : undefined
          }
        >
          {SAVE_STATUS_LABELS[saveStatus]}
        </span>

        <button
          type="button"
          aria-pressed={isPublic}
          onClick={() => {
            setIsPublic((current) => !current);
            markDirty();
          }}
          className="
            rounded-md
            px-2
            py-1
            transition-colors
            hover:bg-zinc-200
          "
        >
          {isPublic ? "Public" : "Private"}
        </button>

        <input
          aria-label="Public page slug"
          value={slug}
          maxLength={200}
          placeholder="public-slug"
          onChange={(event) => {
            setSlug(event.target.value);
            markDirty();
          }}
          className="
            w-36
            border-none
            bg-transparent
            outline-none
            placeholder:text-zinc-400
          "
        />

        {publicUrl ? (
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="
              underline
              underline-offset-4
              hover:text-zinc-900
            "
          >
            Open public page
          </a>
        ) : null}

        <div className="ml-auto flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={
              saveStatus === "saving" ||
              saveStatus === "saved"
            }
            onClick={() => void savePage()}
          >
            {saveStatus === "saving" ? "Saving..." : "Save"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            disabled={saveStatus === "saving"}
            onClick={() => void handleDeleteClick()}
          >
            Delete
          </Button>
        </div>
      </section>

      {errorMessage ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {errorMessage}
        </p>
      ) : null}

      <div className="mt-8">
        <TiptapEditor
          content={content}
          onChange={handleContentChange}
        />
      </div>
    </div>
  );
}

export function PageEditor({
  page,
  isLoading,
  onDelete,
  onSave,
}: PageEditorProps): React.ReactElement {
  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12 text-sm text-zinc-500">
        Loading page...
      </div>
    );
  }

  if (page === null) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12 text-sm text-zinc-500">
        Select or create a page.
      </div>
    );
  }

  if (!isPageContent(page.content)) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-3xl px-6 py-12 text-sm text-red-600"
      >
        This document contains unsupported content.
        Editing has been disabled to protect your data.
      </div>
    );
  }

  return (
    <PageDraft
      key={page.id}
      page={page}
      onDelete={onDelete}
      onSave={onSave}
    />
  );
}