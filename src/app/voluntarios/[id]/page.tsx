"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR, maskCPF } from "@/lib/format";
import { roleLabel } from "@/lib/permissions";
import { DIAS_SEMANA } from "@/data/options";

export default function VisualizarVoluntarioPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useAppStore();
  const vol = state.voluntarios.find((v) => v.id === id);

  if (!vol) {
    return (
      <MobileShell variant="back" backHref="/voluntarios" backTitle="Voluntário">
        <AccessGuard screenId="T03">
          <p className="text-xs text-[#6B7B93] text-center py-6">Voluntário não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const frenteNome = state.frentes.find((f) => f.id === vol.frenteId)?.nome ?? vol.frenteId;

  return (
    <MobileShell variant="back" backHref="/voluntarios" backTitle="Voluntário">
      <AccessGuard screenId="T03">
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-[#1c2434]">{vol.nome}</h1>
            <p className="text-xs text-[#6B7B93]">
              {roleLabel(vol.role)} · {frenteNome}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Data de nascimento</p>
                <p className="font-semibold text-[#1c2434]">{formatDateBR(vol.dataNascimento)}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">CPF</p>
                <p className="font-semibold text-[#1c2434]">{maskCPF(vol.cpf)}</p>
              </div>
            </div>
            <div>
              <p className="text-[#6B7B93]">E-mail</p>
              <p className="font-semibold text-[#1c2434]">{vol.email}</p>
            </div>
            <div>
              <p className="text-[#6B7B93]">Telefone</p>
              <p className="font-semibold text-[#1c2434]">{vol.telefone}</p>
            </div>
            <div>
              <p className="text-[#6B7B93]">Endereço</p>
              <p className="font-semibold text-[#1c2434]">{vol.endereco}</p>
            </div>
          </div>

          {/* Disponibilidade semanal */}
          <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 space-y-2">
            <h2 className="text-sm font-bold text-[#091747]">Disponibilidade semanal</h2>
            <div className="space-y-1.5 text-xs">
              {DIAS_SEMANA.map(({ key, label }) => {
                const cfg = vol.disponibilidadeSemanal[key];
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-semibold text-[#3a4a63]">{label}</span>
                    <span className="text-[#6B7B93]">
                      {cfg.indisponivel ? "Indisponível" : `${cfg.inicio} – ${cfg.fim}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href={`/voluntarios/certidao?id=${vol.id}`}
            className="bb-list-card flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#1E6DF6]" />
              <div>
                <p className="text-sm font-bold text-[#1E6DF6]">Gerenciar certidão criminal</p>
                <p className="text-[11px] text-[#6B93D6]">
                  Vence em {formatDateBR(vol.certidao.dataVencimento)}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
          </Link>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
