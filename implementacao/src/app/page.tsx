"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Baby,
  Banknote,
  BarChart2,
  Calendar,
  Gift,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { daysUntil } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";

export default function HomePage() {
  const router = useRouter();
  const { state, currentUser, hydrated } = useAppStore();

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser) {
    return null;
  }

  const firstName = currentUser.nome.split(/\s+/)[0] || currentUser.nome;
  const certDays = daysUntil(currentUser.certidao.dataVencimento);
  const visibleFrentes = getVisibleFrenteIds(currentUser, state.frentes);
  const pendingSolicitacoes = state.voluntarios.filter(
    (v) => visibleFrentes.includes(v.frenteId) && v.statusSolicitacao === "em_espera"
  ).length;

  const isLeaderOrCoord = currentUser.role === "LIDER" || currentUser.role === "COORDENACAO";

  const tiles = [
    {
      label: "Crianças",
      href: "/criancas",
      bg: "#F5A600",
      icon: Baby,
      visible: true,
    },
    {
      label: "Voluntários",
      href: isLeaderOrCoord ? "/voluntarios" : "/voluntarios/certidao",
      bg: "#009900",
      icon: UserRound,
      visible: true,
    },
    {
      label: "Doações",
      href: "/doacoes",
      bg: "#D60000",
      icon: Gift,
      visible: true,
    },
    {
      label: "Eventos",
      href: "/eventos",
      bg: "#E6007E",
      icon: Calendar,
      visible: true,
    },
    {
      label: "Despesas",
      href: "/despesas",
      bg: "#00A8E8",
      icon: Banknote,
      visible: true,
    },
    {
      label: "Relatórios",
      href: "/relatorios",
      bg: "#8F00B5",
      icon: BarChart2,
      visible: isLeaderOrCoord,
    },
  ].filter((t) => t.visible);

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T02">
        <div className="pt-3 space-y-6">
          <div className="px-1">
            <h1 className="text-3xl leading-tight text-[#1c2434] font-normal">
              Olá, <strong className="font-bold">{firstName}!</strong>
            </h1>
            <p className="mt-1 text-base font-bold text-[#1c2434]">
              Qual ação quer executar?
            </p>
          </div>

          {/* Grade 2×3 de blocos coloridos idêntica ao Bubble */}
          <div className="grid grid-cols-2 gap-3.5">
            {tiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.href}
                  href={tile.href}
                  style={{ backgroundColor: tile.bg }}
                  className="relative h-24 rounded-2xl p-3.5 text-white shadow-sm hover:brightness-95 active:scale-[0.99] transition-all flex items-end justify-between overflow-hidden"
                >
                  <span className="text-base font-bold leading-none">{tile.label}</span>
                  <Icon className="h-11 w-11 stroke-[1.7] text-white/95 self-start -mr-0.5 -mt-0.5" />
                </Link>
              );
            })}
          </div>

          {/* Avisos operacionais da frente e da certidão */}
          {certDays <= 7 && currentUser.certidao.status === "valida" && (
            <Link
              href="/voluntarios/certidao"
              className="flex items-start gap-3 rounded-2xl border border-[#FFB505]/50 bg-amber-50 p-3.5"
            >
              <AlertTriangle className="h-5 w-5 text-[#F5A600] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-[#091747]">
                  Sua certidão criminal vence em {certDays} dia(s)
                </p>
                <p className="text-[#6B7B93] mt-0.5">Toque aqui para enviar a certidão renovada.</p>
              </div>
            </Link>
          )}

          {isLeaderOrCoord && pendingSolicitacoes > 0 && (
            <Link
              href="/voluntarios/solicitacoes"
              className="bb-list-card flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#1E6DF6] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#1E6DF6]">
                    {pendingSolicitacoes} solicitação(ões) de voluntariado
                  </p>
                  <p className="text-[11px] text-[#6B7B93]">Aguardando análise e aprovação</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#1E6DF6]">Abrir →</span>
            </Link>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
