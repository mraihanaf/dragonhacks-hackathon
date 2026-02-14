"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3;

interface OtpVerificationWizardProps {
  phoneNumber: string;
  /** Start at step 2 (enter code) when OTP was already sent by the parent (e.g. phone page). */
  initialStep?: Step;
  onSuccess?: () => void;
  onResend?: () => void;
  className?: string;
}

export function OtpVerificationWizard({
  phoneNumber,
  initialStep = 1,
  onSuccess,
  onResend,
  className,
}: OtpVerificationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(initialStep);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = async () => {
    setError(null);
    setLoading(true);
    const { error: sendError } = await authClient.phoneNumber.sendOtp({
      phoneNumber,
    });
    setLoading(false);
    if (sendError) {
      setError(sendError.message ?? "Failed to send OTP");
      return;
    }
    setStep(2);
    onResend?.();
  };

  const handleVerify = async () => {
    setError(null);
    if (!code.trim() || code.length < 6) {
      setError("Enter the 6-digit OTP code");
      return;
    }
    setLoading(true);
    const { error: verifyError } = await authClient.phoneNumber.verify({
      phoneNumber,
      code: code.trim(),
      disableSession: false,
    });
    setLoading(false);
    if (verifyError) {
      const msg = verifyError.message ?? "Verification failed";
      setError(msg);
      if (msg.toLowerCase().includes("too many attempts")) {
        setError("Too many attempts. Please request a new OTP code.");
      }
      return;
    }
    setStep(3);
    onSuccess?.();
    if (!onSuccess) router.push("/discover");
  };

  const handleSuccessRedirect = () => {
    onSuccess?.();
    if (!onSuccess) router.push("/discover");
  };

  if (step === 1) {
    return (
      <Card className={cn("w-full max-w-sm", className)}>
        <CardHeader>
          <CardTitle>Verify phone number</CardTitle>
          <CardDescription>
            We&apos;ll send an OTP code to the number below.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border bg-muted/50 px-3 py-2 font-medium text-foreground">
            {phoneNumber}
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </CardContent>
        <CardFooter>
          <Button
            className="w-full"
            onClick={handleSendOtp}
            disabled={loading}
          >
            {loading ? "Sending..." : "Send OTP"}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (step === 2) {
    return (
      <Card className={cn("w-full max-w-sm", className)}>
        <CardHeader>
          <CardTitle>Enter OTP code</CardTitle>
          <CardDescription>
            A 6-digit code was sent to {phoneNumber}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="text-center text-lg tracking-[0.5em]"
            aria-label="6-digit OTP code"
          />
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={handleSendOtp}
            disabled={loading}
          >
            {loading ? "Sending..." : "Resend OTP"}
          </Button>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setStep(1)}
            disabled={loading}
          >
            Back
          </Button>
          <Button
            className="flex-1"
            onClick={handleVerify}
            disabled={loading || code.length < 6}
          >
            {loading ? "Verifying..." : "Verify"}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className={cn("w-full max-w-sm", className)}>
      <CardHeader>
        <CardTitle>Verification successful</CardTitle>
        <CardDescription>
          Your phone number is verified. You&apos;re signed in.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className="w-full" onClick={handleSuccessRedirect}>
          Continue
        </Button>
      </CardFooter>
    </Card>
  );
}
