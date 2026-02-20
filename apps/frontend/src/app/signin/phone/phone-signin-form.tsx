"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OtpVerificationWizard } from "@/components/auth/otp-verification-wizard";

type PhoneSignInFormProps = {
  callbackUrl?: string;
};

export function PhoneSignInForm({
  callbackUrl = "/discover",
}: PhoneSignInFormProps) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showWizard, setShowWizard] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = phoneNumber.startsWith("+")
      ? phoneNumber
      : phoneNumber
        ? `+${phoneNumber}`
        : "";
    if (!normalized.replace(/\D/g, "").length) {
      setError("Enter a valid phone number");
      return;
    }
    setError(null);
    setLoading(true);
    const { error: sendError } = await authClient.phoneNumber.sendOtp({
      phoneNumber: normalized,
    });
    setLoading(false);
    if (sendError) {
      setError(sendError.message ?? "Failed to send OTP");
      return;
    }
    setPhoneNumber(normalized);
    setShowWizard(true);
  };

  const normalizedPhone = phoneNumber.startsWith("+")
    ? phoneNumber
    : phoneNumber
      ? `+${phoneNumber}`
      : "";

  if (showWizard && normalizedPhone) {
    return (
      <OtpVerificationWizard
        phoneNumber={normalizedPhone}
        initialStep={2}
        onSuccess={() => {
          window.location.href = callbackUrl;
        }}
      />
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in with phone</CardTitle>
        <CardDescription>
          Enter your phone number. We&apos;ll send you a one-time code to sign
          in.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSendOtp} className="space-y-3">
          <Input
            type="tel"
            placeholder="Phone number (e.g. +1234567890)"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full"
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
