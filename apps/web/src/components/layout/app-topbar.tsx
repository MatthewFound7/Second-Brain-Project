import { Button } from "@/components/ui/button";

type AppTopbarProps = {
  email: string;
  onLogout: () => void;
};

export function AppTopbar({
  email,
  onLogout,
}: AppTopbarProps): React.ReactElement {
  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white/80 px-6 backdrop-blur">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
          Workspace
        </p>
        <p className="text-sm font-medium text-zinc-800">{email}</p>
      </div>

      <Button variant="secondary" onClick={onLogout}>
        Sign out
      </Button>
    </header>
  );
}