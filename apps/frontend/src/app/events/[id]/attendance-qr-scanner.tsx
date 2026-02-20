"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  onScanSuccess: (registrationId: string) => void;
  onError?: (message: string) => void;
};

export function AttendanceQrScanner({
  open,
  onOpenChange,
  eventId,
  onScanSuccess,
  onError,
}: Props) {
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "qr-reader";

  useEffect(() => {
    if (!open) return;
    setScanError(null);
    const timer = setTimeout(() => {
      const el = document.getElementById(containerId);
      if (!el) {
        setScanError("Scanner container not found");
        return;
      }
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      scanner
        .start(
          { facingMode: "environment" },
          { fps: 5, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            const id = decodedText.trim();
            if (id) {
              scanner.stop().then(() => {
                scannerRef.current = null;
                onScanSuccess(id);
                onOpenChange(false);
              });
            }
          },
          () => {},
        )
        .catch((err: Error) => {
          setScanError(err?.message ?? "Could not start camera");
          onError?.(err?.message ?? "Could not start camera");
        });
    }, 100);
    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [open, onScanSuccess, onOpenChange, onError]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <p className="text-center font-medium">Scan participant QR code</p>
        {scanError && (
          <p className="text-center text-sm text-destructive">{scanError}</p>
        )}
        <div
          id={containerId}
          className="min-h-[250px] w-full rounded-lg overflow-hidden"
        />
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
      </DialogContent>
    </Dialog>
  );
}
