"use client";

import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CopyLinkButton({ path }: { path: string }) {
  const handleCopy = () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${path}`
        : path;
    navigator.clipboard.writeText(url);
  };
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-zinc-400"
      onClick={handleCopy}
    >
      <Copy className="mr-1.5 h-3.5 w-3.5" />
      Copy Link
    </Button>
  );
}
