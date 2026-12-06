"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import type { RegistroPauta } from "@/types/domain";

export default function PautaEventoPage() {
  const { id } = useParams<{ id: string }>();
  const { state, saveAttendance } = useAppStore();

  const evt = state.eventos.find((e) => e.id === id);
  const criancasFrente = useMemo(
    () => (evt ? state.criancas.filter((c) => c.frenteId === evt.frenteId && c.ativo) : []),
    [state.criancas, evt]
  );

  const [registros, setRegistros] = useState<Record<string, RegistroPauta>>(() => {
    const map: Record<string, RegistroPauta> = {};
    for (const c of criancasFrente) {
      const saved = evt?.pauta.find((p) => p.criancaId === c.id);
      map[c.id] = saved ?? { criancaId: c.id, presente: false };
    }
    return map;
  });

  const [viaPapel, setViaPapel] = useState(evt?.pautaViaPapel ?? false);
  const [novoVisitante, setNovoVisitante] = useState("");
  const [visitantesNomes, setVisitantesNomes] = useState<string[]>([]);

  if (!evt) {
    return (
      <MobileShell variant="back" backHref="/eventos" backTitle="Pauta">
        <AccessGuard screenId="T13">
          <p className="text-xs text-[#6B7B93] text-center py-6">Evento não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const togglePresente = (criancaId: string) => {
    setRegistros((prev) => {
      const cur = prev[criancaId] ?? { criancaId, presente: false };
      const nextPresente = !cur.presente;
      return {
        ...prev,
        [criancaId]: {
          criancaId,
          presente: nextPresente,
          comportamento: nextPresente ? cur.comportamento ?? "bom" : undefined,
        },
      };
    });
  };

  const setBehavior = (criancaId: string, comp: "bom" | "mau") => {
    setRegistros((prev) => {
      const cur = prev[criancaId] ?? { criancaId, presente: false };
      if (!cur.presente) return prev;
      return { ...prev, [criancaId]: { ...cur, comportamento: comp } };
    });
  };

  const addVisitor = () => {
    const clean = novoVisitante.trim();
    if (!clean) return;
    setVisitantesNomes((prev) => [...prev, clean]);
    setNovoVisitante("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAttendance({
      eventoId: evt.id,
      pauta: Object.values(registros),
      viaPapel,
      novosVisitantesNomes: visitantesNomes,
    });
  };

  return (
    <MobileShell variant="back" backHref={`/eventos/${evt.id}`} backTitle="Pauta">
      <AccessGuard screenId="T13">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-[#1c2434] leading-snug">Pauta — {evt.nome}</h1>
              <p className="text-xs text-[#6B7B93]">{formatDateBR(evt.data)}</p>
            </div>
            <Link
              href={`/eventos/${evt.id}`}
              className="text-xs font-bold text-[#1E6DF6] shrink-0"
            >
              Voltar ao Evento
            </Link>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
            <input
              type="checkbox"
              checked={viaPapel}
              onChange={(e) => setViaPapel(e.target.checked)}
              className="h-4 w-4 accent-[#1E6DF6]"
            />
            Chamada transcrita de pauta em papel
          </label>

          {/* Lista de Crianças: Ausente / Presente + Comportamento */}
          <div className="space-y-2.5">
            {criancasFrente.map((c) => {
              const reg = registros[c.id] ?? { criancaId: c.id, presente: false };
              return (
                <div key={c.id} className="bb-list-card space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#091747]">{c.nome}</span>
                    <button
                      type="button"
                      onClick={() => togglePresente(c.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                        reg.presente
                          ? "bg-[#2EA84A] text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {reg.presente ? "Presente" : "Ausente"}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[11px] text-[#6B7B93]">Comportamento:</span>
                    <button
                      type="button"
                      disabled={!reg.presente}
                      aria-label={`Comportamento Bom para ${c.nome}`}
                      onClick={() => setBehavior(c.id, "bom")}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold border disabled:opacity-40 cursor-pointer ${
                        reg.presente && reg.comportamento === "bom"
                          ? "bg-[#1E6DF6] text-white border-[#1E6DF6]"
                          : "bg-white text-[#3a4a63] border-[#DCE5F2]"
                      }`}
                    >
                      Bom
                    </button>
                    <button
                      type="button"
                      disabled={!reg.presente}
                      aria-label={`Comportamento Mau para ${c.nome}`}
                      onClick={() => setBehavior(c.id, "mau")}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold border disabled:opacity-40 cursor-pointer ${
                        reg.presente && reg.comportamento === "mau"
                          ? "bg-[#FFB505] text-white border-[#FFB505]"
                          : "bg-white text-[#3a4a63] border-[#DCE5F2]"
                      }`}
                    >
                      Atenção
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Registro de visitantes presentes */}
          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-[#091747]">Registrar visitante presente</p>
            <div className="flex gap-2">
              <input
                aria-label="Nome do novo visitante"
                value={novoVisitante}
                onChange={(e) => setNovoVisitante(e.target.value)}
                placeholder="Nome da criança visitante"
                className="bb-input min-h-9 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addVisitor}
                className="bb-btn-outline min-h-9 px-3 py-1 text-xs shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Incluir
              </button>
            </div>
            {visitantesNomes.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {visitantesNomes.map((vn, i) => (
                  <span
                    key={`${vn}-${i}`}
                    className="rounded-full bg-white border border-[#C9DDFD] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6DF6]"
                  >
                    {vn}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="bb-btn-primary w-full text-xs">
            Gravar Pauta e Atualizar Visitantes
          </button>
        </form>
      </AccessGuard>
    </MobileShell>
  );
}
