"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { useAppStore } from "@/store/app-store";

export function ToastBanner() {
  const { toast, clearToast } = useAppStore();

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 5000);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[390px]"
    >
      <div
        className={`flex items-start gap-2.5 rounded-2xl border p-3.5 shadow-lg ${
          toast.ok
            ? "border-[#2EA84A]/40 bg-emerald-50 text-[#091747]"
            : "border-[#EF2F15]/40 bg-red-50 text-[#091747]"
        }`}
      >
        {toast.ok ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2EA84A] mt-0.5" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0 text-[#EF2F15] mt-0.5" />
        )}
        <p className="flex-1 text-xs font-semibold leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Fechar aviso"
          className="text-slate-400 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
