"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { canAccessScreen } from "@/lib/permissions";
import type { ScreenId } from "@/types/domain";

export function AccessGuard({
  screenId,
  children,
}: {
  screenId: ScreenId;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { currentUser, hydrated } = useAppStore();
  const check = canAccessScreen(currentUser, screenId);

  useEffect(() => {
    if (hydrated && check.reason === "unauthenticated") {
      router.replace("/login");
    }
  }, [hydrated, check.reason, router]);

  if (!hydrated) {
    return (
      <div className="py-12 text-center text-sm font-medium text-[#6B7B93]">
        Carregando...
      </div>
    );
  }

  if (check.allowed) {
    return <>{children}</>;
  }

  if (check.reason === "unauthenticated") {
    return null;
  }

  if (check.reason === "cert_expired") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#EF2F15]/30 bg-red-50 p-5 my-4 space-y-3"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EF2F15] text-white">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#091747]">
              Acesso aos dados bloqueado por certidão vencida
            </h2>
            <p className="mt-1 text-xs text-[#4b647d] leading-relaxed">
              Voluntários com certidão negativa criminal vencida (validade de 90 dias) precisam
              enviar uma nova certidão para que o líder da frente reative o acesso.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/voluntarios/certidao" className="bb-btn-primary text-xs">
            Enviar Certidão Renovada
          </Link>
          <Link href="/notificacoes" className="bb-btn-outline text-xs">
            Ver Notificações
          </Link>
        </div>
      </div>
    );
  }

  if (check.reason === "candidate_pending") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FFB505]/50 bg-amber-50 p-5 my-4 space-y-3"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFB505] text-white">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#091747]">
              Solicitação aguardando aprovação do líder de frente
            </h2>
            <p className="mt-1 text-xs text-[#4b647d] leading-relaxed">
              Antes da validação da certidão e aprovação pelo líder da frente, o candidato não
              possui acesso aos dados internos do Instituto.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/voluntarios/certidao" className="bb-btn-primary text-xs">
            Acompanhar Certidão
          </Link>
          <Link href="/notificacoes" className="bb-btn-outline text-xs">
            Ver Notificações
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div role="alert" className="bb-list-card my-4 text-center space-y-3">
      <p className="text-sm font-bold text-[#091747]">Área restrita para o seu perfil atual</p>
      <p className="text-xs text-[#6B7B93]">
        Esta operação está disponível apenas para perfis autorizados da frente.
      </p>
      <Link href="/" className="bb-btn-primary text-xs">
        Voltar ao Início
      </Link>
    </div>
  );
}
