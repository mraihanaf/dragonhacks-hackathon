import Link from "next/link";
import { PathwayLogo } from "@/components/pathway-logo";
import { PhoneSignUpForm } from "./phone-signup-form";

export const metadata = {
  title: "Sign up with phone — Pathway",
  description: "Create an account with your phone number",
};

export default function SignUpPhonePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#fdfdfd] px-6 py-12 dark:bg-[#0a0a0a]">
      <PathwayLogo showIcon={false} />
      <PhoneSignUpForm />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href="/signup"
          className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
        >
          Back to sign up
        </Link>
      </p>
    </div>
  );
}
