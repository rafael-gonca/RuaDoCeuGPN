"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface SuccessPopupProps {
  open: boolean;
  title: string;
  message: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function SuccessPopup({
  open,
  title,
  message,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: SuccessPopupProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091747]/45 p-4"
    >
      <div className="w-full max-w-[360px] rounded-2xl bg-white p-6 text-center shadow-2xl space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2EA84A]/15 text-[#2EA84A]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div>
          <h2 id="popup-title" className="text-lg font-bold text-[#091747]">
            {title}
          </h2>
          <p className="mt-1.5 text-xs text-[#6B7B93] leading-relaxed">{message}</p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <button type="button" onClick={onPrimary} className="bb-btn-primary w-full">
            {primaryLabel}
          </button>
          {secondaryLabel && onSecondary && (
            <button type="button" onClick={onSecondary} className="bb-btn-outline w-full">
              {secondaryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
