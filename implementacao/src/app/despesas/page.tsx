"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Banknote, Calendar, Plus } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";
import { CATEGORIAS_DESPESA } from "@/data/options";

export default function DespesasPage() {
  const { state, currentUser } = useAppStore();
  const [eventoFiltro, setEventoFiltro] = useState("TODOS");
  const [dataFiltro, setDataFiltro] = useState("");
  const [catFiltro, setCatFiltro] = useState("TODAS");

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const eventosFrente = useMemo(
    () => state.eventos.filter((e) => visibleFrentes.includes(e.frenteId)),
    [state.eventos, visibleFrentes]
  );

  const despesasFiltradas = useMemo(
    () =>
      state.despesas.filter((d) => {
        if (!visibleFrentes.includes(d.frenteId)) return false;
        if (eventoFiltro !== "TODOS" && d.eventoId !== eventoFiltro) return false;
        if (dataFiltro && d.data !== dataFiltro) return false;
        if (catFiltro !== "TODAS" && d.categoria !== catFiltro) return false;
        return true;
      }),
    [state.despesas, visibleFrentes, eventoFiltro, dataFiltro, catFiltro]
  );

  const totalValor = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0);

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T17">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h1 className="text-2xl font-bold text-[#1c2434]">Despesas</h1>
            <p className="text-xs font-bold text-[#1E6DF6]">
              Total: {formatCurrencyBRL(totalValor)}
            </p>
          </div>

          <div className="space-y-2">
            <select
              aria-label="Evento relacionado"
              value={eventoFiltro}
              onChange={(e) => setEventoFiltro(e.target.value)}
              className="bb-input text-xs"
            >
              <option value="TODOS">Evento relacionado</option>
              {eventosFrente.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nome}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                aria-label="Data da despesa"
                value={dataFiltro}
                onChange={(e) => setDataFiltro(e.target.value)}
                className="bb-input text-xs"
              />
              <select
                aria-label="Categoria da despesa"
                value={catFiltro}
                onChange={(e) => setCatFiltro(e.target.value)}
                className="bb-input text-xs"
              >
                <option value="TODAS">Categoria</option>
                {CATEGORIAS_DESPESA.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {currentUser?.role !== "COORDENACAO" && (
            <Link href="/despesas/nova" className="bb-btn-primary w-full text-xs">
              <Plus className="h-4 w-4" />
              Registrar despesa
            </Link>
          )}

          <div className="space-y-2.5">
            {despesasFiltradas.map((d) => (
              <Link key={d.id} href={`/despesas/${d.id}`} className="block bb-list-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                      <Banknote className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1E6DF6]">{d.categoria}</p>
                      <p className="text-xs font-semibold text-[#091747] truncate">
                        {formatCurrencyBRL(d.valor)}
                      </p>
                      <p className="text-[11px] text-[#6B93D6] flex items-center gap-1 mt-0.5">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>{formatDateBR(d.data)}</span>
                        {d.semComprovante && (
                          <span className="text-[#EF2F15] font-semibold">· Sem comprovante</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}

            {despesasFiltradas.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                Nenhuma despesa encontrada para esses filtros.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
