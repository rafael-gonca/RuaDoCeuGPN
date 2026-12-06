"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarClock,
  ChevronRight,
  KeyRound,
  Pencil,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR, maskCPF } from "@/lib/format";
import { roleLabel } from "@/lib/permissions";

export default function PerfilPage() {
  const { state, currentUser, switchPersona, resetDemoData } = useAppStore();

  const frenteNome =
    state.frentes.find((f) => f.id === currentUser?.frenteId)?.nome ?? "Instituto Rua do Céu";

  return (
    <MobileShell variant="back" backHref="/">
      <AccessGuard screenId="T20">
        {currentUser && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-[#1c2434]">Informações da conta</h1>
                <p className="text-xs text-[#6B7B93]">{roleLabel(currentUser.role)}</p>
              </div>
              <Link href="/perfil/editar" className="bb-btn-outline min-h-9 px-3.5 py-1.5 text-xs">
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Link>
            </div>

            <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2.5 text-xs">
              <div>
                <p className="text-[#6B7B93]">Nome</p>
                <p className="font-bold text-[#091747] text-sm">{currentUser.nome}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[#6B7B93]">Data de nascimento</p>
                  <p className="font-semibold text-[#1c2434]">
                    {formatDateBR(currentUser.dataNascimento)}
                  </p>
                </div>
                <div>
                  <p className="text-[#6B7B93]">CPF</p>
                  <p className="font-semibold text-[#1c2434]">{maskCPF(currentUser.cpf)}</p>
                </div>
              </div>
              <div>
                <p className="text-[#6B7B93]">E-mail</p>
                <p className="font-semibold text-[#1c2434]">{currentUser.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[#6B7B93]">Telefone</p>
                  <p className="font-semibold text-[#1c2434]">{currentUser.telefone}</p>
                </div>
                <div>
                  <p className="text-[#6B7B93]">Frente</p>
                  <p className="font-semibold text-[#1c2434]">{frenteNome}</p>
                </div>
              </div>
              <div>
                <p className="text-[#6B7B93]">Endereço</p>
                <p className="font-semibold text-[#1c2434]">{currentUser.endereco}</p>
              </div>
            </div>

            {/* Sub-cards idênticos ao Bubble */}
            <div className="space-y-2.5">
              <Link
                href="/perfil/disponibilidade"
                className="bb-list-card flex items-center justify-between"
              >
                <span className="flex items-center gap-3">
                  <CalendarClock className="h-5 w-5 text-[#1E6DF6]" />
                  <span>
                    <span className="block text-sm font-semibold text-[#1E6DF6]">
                      Disponibilidade
                    </span>
                    <span className="block text-[11px] text-[#6B7B93]">
                      Dias e horários semanais para atuação
                    </span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
              </Link>

              <Link
                href="/voluntarios/certidao"
                className="bb-list-card flex items-center justify-between"
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#1E6DF6]" />
                  <span>
                    <span className="block text-sm font-semibold text-[#1E6DF6]">
                      Certidão Negativa Criminal
                    </span>
                    <span className="block text-[11px] text-[#6B7B93]">
                      Validade até {formatDateBR(currentUser.certidao.dataVencimento)}
                    </span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
              </Link>

              <Link
                href="/alterar-senha"
                className="bb-list-card flex items-center justify-between"
              >
                <span className="flex items-center gap-3">
                  <KeyRound className="h-5 w-5 text-[#1E6DF6]" />
                  <span>
                    <span className="block text-sm font-semibold text-[#1E6DF6]">Senha</span>
                    <span className="block text-[11px] text-[#6B7B93]">Alterar senha de acesso</span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
              </Link>
            </div>

            {/* Troca rápida de perfil demo + reset */}
            <div className="rounded-2xl border border-[#DCE5F2] bg-slate-50 p-4 space-y-3">
              <label htmlFor="demo-persona-select" className="bb-label mb-0">
                Alternar Perfil Demo
              </label>
              <select
                id="demo-persona-select"
                value={currentUser.id}
                onChange={(e) => switchPersona(e.target.value)}
                className="bb-input"
              >
                {state.voluntarios.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nome} ({roleLabel(v.role)}
                    {v.certidao.status === "vencida" ? " · Vencida" : ""})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={resetDemoData}
                className="bb-btn-outline w-full text-xs min-h-10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restaurar Dados Demo
              </button>
            </div>
          </div>
        )}
      </AccessGuard>
    </MobileShell>
  );
}
