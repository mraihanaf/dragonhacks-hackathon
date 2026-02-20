import Link from "next/link";
import { PathwayLogo } from "@/components/pathway-logo";
import { PhoneSignInForm } from "./phone-signin-form";

export const metadata = {
  title: "Sign in with phone — Pathway",
  description: "Sign in with your phone number",
};

export default async function SignInPhonePage({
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
      <PhoneSignInForm callbackUrl={callbackUrl} />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href={
            callbackUrl !== "/discover"
              ? `/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/signin"
          }
          className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
