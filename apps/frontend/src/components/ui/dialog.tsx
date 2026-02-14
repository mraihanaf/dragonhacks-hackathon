"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function Dialog({
  open,
  onOpenChange,
  children,
  className,
  ...props
}: React.ComponentProps<"dialog"> & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      el.showModal();
    } else {
      el.close();
    }
  }, [open]);
  const handleClose = () => onOpenChange?.(false);
  return (
    <dialog
      ref={ref}
      onCancel={handleClose}
      onClick={(e) => e.target === ref.current && handleClose()}
      className={cn(
        "fixed inset-0 z-50 w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-0 shadow-xl dark:border-zinc-700 dark:bg-zinc-900",
        "m-auto max-h-[calc(100dvh-2rem)] [&::backdrop]:bg-black/50",
        className
      )}
      {...props}
    >
      {children}
    </dialog>
  );
}

function DialogContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("p-6 sm:p-8", className)}
      {...props}
    />
  );
}

export { Dialog, DialogContent };
