import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PathwayLogoProps {
  className?: string;
  /** Show arrow icon next to the wordmark. Default true. */
  showIcon?: boolean;
  /** Size: default (text-xl) or sm (text-lg). */
  size?: "default" | "sm";
}

export function PathwayLogo({
  className,
  showIcon = true,
  size = "default",
}: PathwayLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-1 font-bold tracking-tight text-zinc-900 dark:text-white",
        className,
      )}
    >
      <span
        className={cn(
          "bg-gradient-to-r from-zinc-800 to-zinc-500 bg-clip-text text-transparent dark:from-white dark:to-zinc-400",
          size === "default" ? "text-xl" : "text-lg",
        )}
      >
        pathway
      </span>
      {showIcon && <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400" />}
    </Link>
  );
}
