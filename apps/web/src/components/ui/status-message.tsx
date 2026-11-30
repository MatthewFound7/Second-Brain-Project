import { cn } from "@/lib/cn";

type StatusMessageVariant = "error" | "success" | "info";

type StatusMessageProps = {
  variant?: StatusMessageVariant;
  children: React.ReactNode;
};

const variantClasses: Record<StatusMessageVariant, string> = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-green-200 bg-green-50 text-green-700",
  info: "border-zinc-200 bg-zinc-50 text-zinc-600",
};

export function StatusMessage({
  variant = "info",
  children,
}: StatusMessageProps): React.ReactElement {
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        variantClasses[variant],
      )}
    >
      {children}
    </div>
  );
}