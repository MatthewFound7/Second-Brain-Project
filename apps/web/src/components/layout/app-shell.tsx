type AppShellProps = {
  sidebar: React.ReactNode;
  topbar: React.ReactNode;
  children: React.ReactNode;
};

export function AppShell({
  sidebar,
  topbar,
  children,
}: AppShellProps): React.ReactElement {
  return (
    <div className="flex h-screen bg-zinc-100 text-zinc-950">
      {sidebar}

      <div className="flex min-w-0 flex-1 flex-col">
        {topbar}

        <main className="min-h-0 flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}