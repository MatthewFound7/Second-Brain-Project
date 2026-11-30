import type { Page } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type AppSidebarProps = {
  pages: Page[];
  selectedPageId: number | null;
  isLoading: boolean;
  onCreatePage: () => Promise<void>;
  onSelectPage: (pageId: number) => Promise<void>;
};

export function AppSidebar({
  pages,
  selectedPageId,
  isLoading,
  onCreatePage,
  onSelectPage,
}: AppSidebarProps): React.ReactElement {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-zinc-200 bg-zinc-950 text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
          Second Brain
        </p>
        <h1 className="mt-1 text-lg font-semibold">Notion Portfolio</h1>
      </div>

      <div className="px-3 py-4">
        <Button
          variant="secondary"
          onClick={() => void onCreatePage()}
          className="w-full border-white/10 bg-white/10 text-white hover:bg-white/15"
        >
          + New page
        </Button>
      </div>

      <div className="flex-1 overflow-auto px-3 pb-4">
        <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
          Pages
        </p>

        {isLoading ? (
          <div className="space-y-2 px-2">
            <div className="h-8 animate-pulse rounded-lg bg-white/10" />
            <div className="h-8 animate-pulse rounded-lg bg-white/10" />
            <div className="h-8 animate-pulse rounded-lg bg-white/10" />
          </div>
        ) : pages.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-4 text-sm text-zinc-400">
            No pages yet. Create your first page to start building.
          </div>
        ) : (
          <nav className="space-y-1">
            {pages.map((page) => {
              const isSelected = page.id === selectedPageId;

              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => void onSelectPage(page.id)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-left text-sm transition",
                    isSelected
                      ? "bg-white text-zinc-950"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <div className="truncate font-medium">{page.title}</div>
                  <div
                    className={cn(
                      "truncate text-xs",
                      isSelected ? "text-zinc-500" : "text-zinc-500",
                    )}
                  >
                    {page.is_public && page.slug ? `/p/${page.slug}` : "Private"}
                  </div>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </aside>
  );
}