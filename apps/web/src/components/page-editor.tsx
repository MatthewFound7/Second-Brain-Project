"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusMessage } from "@/components/ui/status-message";

import {
  createHeadingBlock,
  createParagraphBlock,
  isPageContent,
} from "@/lib/content";
import { normalizeSlug } from "@/lib/slug";
import type { Page, PageBlock, PageContent } from "@/lib/types";

type PageEditorProps = {
  page: Page | null;
  isLoading: boolean;
  onDelete: () => Promise<void>;
  onSave: (payload: {
    title: string;
    slug: string | null;
    is_public: boolean;
    content: PageContent;
  }) => Promise<void>;
};

function getInitialTitle(page: Page | null): string {
  return page?.title ?? "";
}

function getInitialSlug(page: Page | null): string {
  return page?.slug ?? "";
}

function getInitialIsPublic(page: Page | null): boolean {
  return page?.is_public ?? false;
}

function getInitialBlocks(page: Page | null): PageBlock[] {
  if (page === null) {
    return [];
  }

  if (isPageContent(page.content)) {
    return page.content.blocks;
  }

  return [];
}

export function PageEditor({
  page,
  isLoading,
  onDelete,
  onSave,
}: PageEditorProps) {
  const [title, setTitle] = useState<string>(() => getInitialTitle(page));
  const [slug, setSlug] = useState<string>(() => getInitialSlug(page));
  const [isPublic, setIsPublic] = useState<boolean>(() => getInitialIsPublic(page));
  const [blocks, setBlocks] = useState<PageBlock[]>(() => getInitialBlocks(page));
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  function updateBlock(index: number, updatedBlock: PageBlock): void {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block, blockIndex) =>
        blockIndex === index ? updatedBlock : block,
      ),
    );
  }

  function removeBlock(index: number): void {
    setBlocks((currentBlocks) =>
      currentBlocks.filter((_, blockIndex) => blockIndex !== index),
    );
  }

  function moveBlockUp(index: number): void {
    if (index === 0) {
      return;
    }

    setBlocks((currentBlocks) => {
      const nextBlocks = [...currentBlocks];
      const currentBlock = nextBlocks[index];
      nextBlocks[index] = nextBlocks[index - 1];
      nextBlocks[index - 1] = currentBlock;
      return nextBlocks;
    });
  }

  function moveBlockDown(index: number): void {
    setBlocks((currentBlocks) => {
      if (index >= currentBlocks.length - 1) {
        return currentBlocks;
      }

      const nextBlocks = [...currentBlocks];
      const currentBlock = nextBlocks[index];
      nextBlocks[index] = nextBlocks[index + 1];
      nextBlocks[index + 1] = currentBlock;
      return nextBlocks;
    });
  }

  function addParagraphBlock(): void {
    setBlocks((currentBlocks) => [...currentBlocks, createParagraphBlock("")]);
  }

  function addHeadingBlock(): void {
    setBlocks((currentBlocks) => [...currentBlocks, createHeadingBlock("", 1)]);
  }

  async function handleSubmit(
    event: React.ChangeEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const normalizedSlug = normalizeSlug(slug);

    await onSave({
      title,
      slug: normalizedSlug,
      is_public: isPublic,
      content: {
        type: "doc",
        blocks,
      },
    });

    setSlug(normalizedSlug ?? "");
    setSaveMessage("Saved");
  }

  async function handleDeleteClick(): Promise<void> {
    const confirmed = window.confirm("Are you sure you want to delete this page?");

    if (!confirmed) {
      return;
    }

    await onDelete();
  }

  async function handleSubmitFromButton(): Promise<void> {
    await onSave({
      title,
      slug: normalizeSlug(slug),
      is_public: isPublic,
      content: {
        type: "doc",
        blocks,
      },
    });

    setSlug(normalizeSlug(slug) ?? "");
    setSaveMessage("Saved");
  }

  const normalizedSlug = normalizeSlug(slug);
  const publicUrl =
    isPublic && normalizedSlug !== null ? `/p/${normalizedSlug}` : null;

  if (isLoading) {
    return <div className="p-6 text-sm text-gray-500">Loading page...</div>;
  }

  if (page === null) {
    return <div className="p-6 text-sm text-gray-500">Select or create a page.</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="border-b border-zinc-200 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                Editing page
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                {title || "Untitled"}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => void handleSubmitFromButton()}>
                Save
              </Button>
              <Button variant="danger" onClick={() => void handleDeleteClick()}>
                Delete
              </Button>
            </div>
          </div>
        </div>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-8 p-6">
          <section className="grid gap-5 md:grid-cols-2">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Untitled"
              />
            </div>

            <div>
              <Label htmlFor="slug">Public slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="my-public-page"
              />
              <p className="mt-2 text-xs text-zinc-500">
                Normalized preview: {normalizedSlug ?? "(empty)"}
              </p>
            </div>
          </section>

          <section className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-800">Public page</p>
              <p className="text-sm text-zinc-500">
                Allow this page to be viewed through its public URL.
              </p>
            </div>

            <input
              id="isPublic"
              type="checkbox"
              checked={isPublic}
              onChange={(event) => setIsPublic(event.target.checked)}
              className="h-5 w-5"
            />
          </section>

          {publicUrl ? (
            <StatusMessage>
              Public URL:{" "}
              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium underline"
              >
                {publicUrl}
              </a>
            </StatusMessage>
          ) : null}

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-950">
                  Content
                </h2>
                <p className="text-sm text-zinc-500">
                  Build your page using structured blocks.
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={addParagraphBlock}>
                  Paragraph
                </Button>
                <Button variant="secondary" onClick={addHeadingBlock}>
                  Heading
                </Button>
              </div>
            </div>

            {blocks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 text-center">
                <h3 className="text-sm font-medium text-zinc-800">
                  No content blocks yet
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Add a heading or paragraph to start building this page.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {blocks.map((block, index) => (
                  <BlockEditor
                    key={index}
                    block={block}
                    index={index}
                    isFirst={index === 0}
                    isLast={index === blocks.length - 1}
                    onChange={updateBlock}
                    onMoveUp={moveBlockUp}
                    onMoveDown={moveBlockDown}
                    onRemove={removeBlock}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="flex items-center gap-3 border-t border-zinc-200 pt-6">
            <Button type="submit">Save changes</Button>
            {saveMessage ? (
              <span className="text-sm text-green-700">{saveMessage}</span>
            ) : null}
          </div>
        </form>
      </Card>
    </div>
  );
}

type BlockEditorProps = {
  block: PageBlock;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (index: number, updatedBlock: PageBlock) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (index: number) => void;
};

function BlockEditor({
  block,
  index,
  isFirst,
  isLast,
  onChange,
  onMoveUp,
  onMoveDown,
  onRemove,
}: BlockEditorProps): React.ReactElement {
  function handleTextChange(text: string): void {
    onChange(index, {
      ...block,
      text,
    });
  }

  function handleHeadingLevelChange(level: 1 | 2 | 3): void {
    if (block.type !== "heading") {
      return;
    }

    onChange(index, {
      ...block,
      level,
    });
  }

  return (
    <div className="group rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-zinc-300 hover:shadow">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            {block.type === "heading" ? "Heading" : "Paragraph"}
          </p>
          <p className="text-sm font-medium text-zinc-800">
            Block {index + 1}
          </p>
        </div>

        <div className="flex items-center gap-2 opacity-100 md:opacity-0 md:transition md:group-hover:opacity-100">
          <Button
            variant="ghost"
            onClick={() => onMoveUp(index)}
            disabled={isFirst}
            className="px-2 py-1 text-xs"
          >
            Up
          </Button>
          <Button
            variant="ghost"
            onClick={() => onMoveDown(index)}
            disabled={isLast}
            className="px-2 py-1 text-xs"
          >
            Down
          </Button>
          <Button
            variant="danger"
            onClick={() => onRemove(index)}
            className="px-2 py-1 text-xs"
          >
            Remove
          </Button>
        </div>
      </div>

      {block.type === "heading" ? (
        <div className="mb-4">
          <Label>Heading level</Label>
          <select
            value={block.level}
            onChange={(event) =>
              handleHeadingLevelChange(Number(event.target.value) as 1 | 2 | 3)
            }
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100"
          >
            <option value={1}>H1</option>
            <option value={2}>H2</option>
            <option value={3}>H3</option>
          </select>
        </div>
      ) : null}

      <div>
        <Label>Text</Label>
        <textarea
          value={block.text}
          onChange={(event) => handleTextChange(event.target.value)}
          className="min-h-[120px] w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-4 focus:ring-zinc-100"
          placeholder={
            block.type === "heading"
              ? "Write a heading..."
              : "Write a paragraph..."
          }
        />
      </div>
    </div>
  );
}