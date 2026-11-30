import type { LabelHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({
  className,
  ...props
}: LabelProps): React.ReactElement {
  return (
    <label
      className={cn("mb-2 block text-sm font-medium text-zinc-800", className)}
      {...props}
    />
  );
}