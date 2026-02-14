"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { User, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

type HeaderAuthProps = {
  /** Use "secondary" on home for the filled Sign In button style */
  signInVariant?: "default" | "secondary";
};

export function HeaderAuth({ signInVariant = "default" }: HeaderAuthProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setOpen(false);
    await authClient.signOut();
    router.push("/discover");
  };

  if (isPending) {
    return (
      <Button size="sm" className="rounded-full" disabled>
        …
      </Button>
    );
  }

  if (!session) {
    return (
      <Button
        size={signInVariant === "secondary" ? "default" : "sm"}
        variant={signInVariant === "secondary" ? "secondary" : "default"}
        className={
          signInVariant === "secondary"
            ? "rounded-full bg-zinc-100 px-5 py-2 dark:bg-white/10 dark:hover:bg-white/20"
            : "rounded-full"
        }
        asChild
      >
        <Link href="/signin">Sign In</Link>
      </Button>
    );
  }

  const name = session.user?.name ?? session.user?.email ?? "Profile";

  return (
    <div className="relative" ref={ref}>
      <Button
        size="sm"
        variant="ghost"
        className="rounded-full gap-2"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <User className="h-4 w-4" />
        <span className="max-w-[120px] truncate">{name}</span>
      </Button>
      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900"
          role="menu"
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            onClick={handleSignOut}
            role="menuitem"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
