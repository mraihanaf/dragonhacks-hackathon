import Link from "next/link";
import { PathwayLogo } from "@/components/pathway-logo";
import { SignUpForm } from "./signup-form";

export const metadata = {
  title: "Sign Up — Pathway",
  description: "Create your Pathway account",
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#fdfdfd] px-6 py-12 dark:bg-[#0a0a0a]">
      <PathwayLogo showIcon={false} />
      <SignUpForm />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
