"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";

export default function NotificacoesPage() {
  const { state, currentUser, markNotificationRead, markAllNotificationsRead } = useAppStore();

  const list = useMemo(() => {
    if (!currentUser) return [];
    return state.notificacoes.filter((n) => n.destinatarioId === currentUser.id);
  }, [state.notificacoes, currentUser]);

  return (
    <MobileShell variant="back" backHref="/" backTitle="Notificações">
      <AccessGuard screenId="T20">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-[#1c2434]">Notificações</h1>
            {list.some((n) => !n.lida) && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-bold text-[#1E6DF6] inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="h-4 w-4" />
                Marcar lidas
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {list.map((n) => (
              <div
                key={n.id}
                className={`bb-list-card space-y-1.5 ${
                  !n.lida ? "border-[#1E6DF6]" : "opacity-80"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <Bell className="h-4 w-4 text-[#1E6DF6] shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-[#091747]">{n.titulo}</p>
                  </div>
                  <span className="text-[10px] text-[#6B7B93] shrink-0">
                    {formatDateBR(n.data)}
                  </span>
                </div>
                <p className="text-xs text-[#3a4a63] pl-6 leading-relaxed">{n.mensagem}</p>
                <div className="flex items-center justify-between pl-6 pt-1">
                  <Link
                    href={n.linkTela}
                    onClick={() => markNotificationRead(n.id)}
                    className="text-[11px] font-bold text-[#1E6DF6]"
                  >
                    Abrir tela →
                  </Link>
                  {!n.lida && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-[10px] font-semibold text-[#6B7B93] cursor-pointer"
                    >
                      Marcar lida
                    </button>
                  )}
                </div>
              </div>
            ))}

            {list.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                Nenhuma notificação no momento.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
