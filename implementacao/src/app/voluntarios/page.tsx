"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ShieldCheck, UserRound } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds, roleLabel } from "@/lib/permissions";
import type { UserRole } from "@/types/domain";

export default function VoluntariosPage() {
  const { state, currentUser } = useAppStore();
  const [search, setSearch] = useState("");
  const [frenteFilter, setFrenteFilter] = useState("TODAS");
  const [roleFilter, setRoleFilter] = useState<"TODOS" | UserRole>("TODOS");

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const pendingCount = useMemo(
    () =>
      state.voluntarios.filter(
        (v) => visibleFrentes.includes(v.frenteId) && v.statusSolicitacao === "em_espera"
      ).length,
    [state.voluntarios, visibleFrentes]
  );

  const aprovados = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.voluntarios.filter((v) => {
      if (!visibleFrentes.includes(v.frenteId)) return false;
      if (v.statusSolicitacao !== "aprovada") return false;
      if (frenteFilter !== "TODAS" && v.frenteId !== frenteFilter) return false;
      if (roleFilter !== "TODOS" && v.role !== roleFilter) return false;
      if (q && !v.nome.toLowerCase().includes(q) && !v.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.voluntarios, visibleFrentes, search, frenteFilter, roleFilter]);

  const frenteName = (id: string) => state.frentes.find((f) => f.id === id)?.nome ?? id;

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T03">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h1 className="text-2xl font-bold text-[#1c2434]">Voluntários</h1>
            <p className="text-xs font-semibold text-[#6B7B93]">Total: {aprovados.length}</p>
          </div>

          {/* Atalhos Solicitações & Certidões */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/voluntarios/solicitacoes"
              className="bb-btn-outline min-h-9 py-1.5 text-xs"
            >
              Solicitações {pendingCount > 0 ? `(${pendingCount})` : ""}
            </Link>
            <Link href="/voluntarios/certidao" className="bb-btn-outline min-h-9 py-1.5 text-xs">
              <ShieldCheck className="h-3.5 w-3.5" />
              Certidões
            </Link>
          </div>

          {/* Filtros Bubble (Nome, Frente, Tipo de Usuário) */}
          <div className="space-y-2">
            <input
              type="search"
              aria-label="Nome do voluntário"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nome"
              className="bb-input"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Frente"
                value={frenteFilter}
                onChange={(e) => setFrenteFilter(e.target.value)}
                className="bb-input text-xs"
              >
                <option value="TODAS">Todas frentes</option>
                {state.frentes
                  .filter((f) => visibleFrentes.includes(f.id))
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nome}
                    </option>
                  ))}
              </select>
              <select
                aria-label="Tipo de Usuário"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as "TODOS" | UserRole)}
                className="bb-input text-xs"
              >
                <option value="TODOS">Tipo de usuário</option>
                <option value="VOLUNTARIO">Voluntário</option>
                <option value="LIDER">Líder</option>
                <option value="COORDENACAO">Coordenação</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {aprovados.map((v) => (
              <Link key={v.id} href={`/voluntarios/${v.id}`} className="block bb-list-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                      <UserRound className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1E6DF6] truncate">{v.nome}</p>
                      <p className="text-[11px] text-[#6B93D6] flex items-center gap-1 mt-0.5">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>{formatDateBR(v.dataNascimento)}</span>
                        <span>·</span>
                        <span>{roleLabel(v.role)}</span>
                      </p>
                      <p className="text-[11px] text-[#6B7B93] truncate">{frenteName(v.frenteId)}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                      v.certidao.status === "valida"
                        ? "bg-emerald-100 text-[#2EA84A]"
                        : "bg-red-100 text-[#EF2F15]"
                    }`}
                  >
                    {v.certidao.status === "valida" ? "Regular" : "Cert. vencida"}
                  </span>
                </div>
              </Link>
            ))}

            {aprovados.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                Nenhum voluntário encontrado.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
