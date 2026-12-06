"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Plus } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";
import type { EventoStatus } from "@/types/domain";

const STATUS_EVENTO: Record<EventoStatus, { label: string; cls: string }> = {
  em_planejamento: { label: "Em planejamento", cls: "bg-slate-200 text-slate-700" },
  aguardando_escala: { label: "Aguardando escala", cls: "bg-amber-100 text-[#B86300]" },
  programado: { label: "Programado", cls: "bg-emerald-100 text-[#2EA84A]" },
  encerrado: { label: "Encerrado", cls: "bg-sky-100 text-[#1E6DF6]" },
  cancelado: { label: "Cancelado", cls: "bg-red-100 text-[#EF2F15]" },
};

export default function EventosPage() {
  const { state, currentUser } = useAppStore();
  const [search, setSearch] = useState("");
  const [dataFiltro, setDataFiltro] = useState("");

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const eventosFiltrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.eventos.filter((e) => {
      if (!visibleFrentes.includes(e.frenteId)) return false;
      if (dataFiltro && e.data !== dataFiltro) return false;
      if (q && !e.nome.toLowerCase().includes(q) && !e.local.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.eventos, visibleFrentes, search, dataFiltro]);

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T09">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h1 className="text-2xl font-bold text-[#1c2434]">Eventos</h1>
            <p className="text-xs font-semibold text-[#6B7B93]">Total: {eventosFiltrados.length}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="search"
              aria-label="Buscar evento por nome"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nome"
              className="bb-input text-xs"
            />
            <input
              type="date"
              aria-label="Filtrar por data"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
              className="bb-input text-xs"
            />
          </div>

          {currentUser?.role === "LIDER" && (
            <Link href="/eventos/novo" className="bb-btn-primary w-full text-xs">
              <Plus className="h-4 w-4" />
              Novo evento
            </Link>
          )}

          <div className="space-y-2.5">
            {eventosFiltrados.map((e) => {
              const st = STATUS_EVENTO[e.status];
              return (
                <Link key={e.id} href={`/eventos/${e.id}`} className="block bb-list-card space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#1E6DF6] leading-snug">{e.nome}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${st.cls}`}>
                      {st.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B93D6] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{e.local}</span>
                  </p>
                  <p className="text-xs text-[#6B93D6] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {formatDateBR(e.data)} · {e.horario}
                    </span>
                  </p>
                </Link>
              );
            })}

            {eventosFiltrados.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                Nenhum evento encontrado.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
