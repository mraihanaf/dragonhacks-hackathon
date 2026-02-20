import Link from "next/link";
import { PathwayLogo } from "@/components/pathway-logo";
import { SignInForm } from "./signin-form";

export const metadata = {
  title: "Sign In — Pathway",
  description: "Sign in to Pathway",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl =
    params.callbackUrl?.trim() && params.callbackUrl.startsWith("/")
      ? params.callbackUrl
      : "/discover";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#fdfdfd] px-6 py-12 dark:bg-[#0a0a0a]">
      <PathwayLogo showIcon={false} />
      <SignInForm callbackUrl={callbackUrl} />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
