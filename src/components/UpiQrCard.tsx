"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, QrCode, Smartphone } from "lucide-react";
import { formatINR } from "@/lib/format";

interface UpiQrPayload {
  merchantUpiId: string;
  merchantName: string;
  amount: number;
  upiUri: string;
  qrDataUrl: string;
}

export function UpiQrCard({
  amount,
  note = "Pawhaus Order",
  compact = false,
}: {
  amount: number;
  note?: string;
  compact?: boolean;
}) {
  const [qr, setQr] = useState<UpiQrPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/upi-qr?amount=${encodeURIComponent(amount.toFixed(2))}&note=${encodeURIComponent(note)}`
        );
        const data = await res.json();
        if (active && res.ok) {
          setQr(data);
        }
      } catch {
        // Leave null on error
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [amount, note]);

  async function handleCopy() {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.merchantUpiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div
      className={`rounded-[28px] border border-neutral-200 bg-white ${
        compact ? "p-6" : "p-7"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-white">
            <QrCode className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-neutral-950">
              UPI Payment Only
            </p>
            <p className="text-[11px] text-neutral-500">
              GPay · PhonePe · Paytm · BHIM
            </p>
          </div>
        </div>
        {amount > 0 && (
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-950">
            {formatINR(amount)}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-col items-center rounded-3xl bg-neutral-50 p-6">
        {loading || !qr ? (
          <div className="h-48 w-48 animate-pulse rounded-2xl bg-neutral-200" />
        ) : (
          <img
            src={qr.qrDataUrl}
            alt={`UPI QR code to pay ${qr.merchantName}`}
            className="h-48 w-48 rounded-2xl border border-neutral-200 bg-white p-2"
          />
        )}

        <p className="mt-4 flex items-center gap-1.5 text-xs text-neutral-600">
          <Smartphone className="h-3.5 w-3.5" />
          Scan with any UPI app to complete payment
        </p>

        {qr && (
          <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2">
            <span className="truncate font-mono text-xs text-neutral-800">
              {qr.merchantUpiId}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-950 px-3 py-1 text-[11px] font-medium text-white transition hover:bg-neutral-800"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
