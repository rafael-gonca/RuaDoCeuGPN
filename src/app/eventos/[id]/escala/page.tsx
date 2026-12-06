"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Clock, ShieldAlert, XCircle } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";

export default function EscalaEventoPage() {
  const { id } = useParams<{ id: string }>();
  const {
    state,
    currentUser,
    assignVolunteers,
    respondToAssignment,
    simulateP03Deadline2Days,
  } = useAppStore();

  const evt = state.eventos.find((e) => e.id === id);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    evt ? evt.escalacoes.map((s) => s.voluntarioId) : []
  );
  const [motivoRecusa, setMotivoRecusa] = useState("");

  const frenteVols = useMemo(
    () =>
      evt
        ? state.voluntarios.filter(
            (v) => v.frenteId === evt.frenteId && v.statusSolicitacao === "aprovada"
          )
        : [],
    [state.voluntarios, evt]
  );

  if (!evt) {
    return (
      <MobileShell variant="back" backHref="/eventos" backTitle="Escala">
        <AccessGuard screenId="T12">
          <p className="text-xs text-[#6B7B93] text-center py-6">Evento não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const isLeader = currentUser?.role === "LIDER";
  const myEscalacao = evt.escalacoes.find((s) => s.voluntarioId === currentUser?.id);

  const toggleVol = (vid: string) => {
    setSelectedIds((prev) =>
      prev.includes(vid) ? prev.filter((x) => x !== vid) : [...prev, vid]
    );
  };

  return (
    <MobileShell variant="back" backHref={`/eventos/${evt.id}`} backTitle="Escala">
      <AccessGuard screenId="T12">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-[#1c2434] leading-snug">
                Escala de Voluntários — {evt.nome}
              </h1>
            </div>
            <Link
              href={`/eventos/${evt.id}`}
              className="text-xs font-bold text-[#1E6DF6] shrink-0"
            >
              Voltar ao Evento
            </Link>
          </div>

          {myEscalacao && (
            <div className="rounded-2xl border border-[#C9DDFD] bg-[#F4F8FF] p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-[#091747]">
                Minha confirmação na escala ({myEscalacao.status})
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => respondToAssignment(evt.id, currentUser!.id, true)}
                  className="rounded-full bg-[#2EA84A] py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmar Presença
                </button>
                <button
                  type="button"
                  onClick={() =>
                    respondToAssignment(
                      evt.id,
                      currentUser!.id,
                      false,
                      motivoRecusa || "Indisponível na data."
                    )
                  }
                  className="rounded-full bg-[#EF2F15] py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Recusar
                </button>
              </div>
              <input
                value={motivoRecusa}
                onChange={(e) => setMotivoRecusa(e.target.value)}
                placeholder="Motivo se não puder participar..."
                className="bb-input min-h-9 py-1 text-xs"
              />
            </div>
          )}

          {isLeader && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#091747]">Selecionar voluntários da frente</p>
              {frenteVols.map((v) => {
                const blocked = v.certidao.status !== "valida" || !v.acessoAtivo;
                const checked = selectedIds.includes(v.id);
                return (
                  <label
                    key={v.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs ${
                      blocked
                        ? "border-red-200 bg-red-50/70 opacity-75 cursor-not-allowed"
                        : "border-[#DCE5F2] bg-[#F8FAFF] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        disabled={blocked}
                        checked={checked}
                        onChange={() => toggleVol(v.id)}
                        className="h-4 w-4 accent-[#1E6DF6]"
                      />
                      <div>
                        <p className="font-bold text-[#091747]">{v.nome}</p>
                        <p className="text-[11px] text-[#6B7B93]">
                          {v.disponibilidade.join(" · ")}
                        </p>
                      </div>
                    </div>
                    {blocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#EF2F15]">
                        <ShieldAlert className="h-3 w-3" />
                        Certidão vencida
                      </span>
                    )}
                  </label>
                );
              })}

              <button
                type="button"
                onClick={() => assignVolunteers(evt.id, selectedIds)}
                className="bb-btn-primary w-full text-xs"
              >
                Salvar Escala e Notificar Voluntários
              </button>

              <button
                type="button"
                onClick={() => simulateP03Deadline2Days(evt.id)}
                className="w-full rounded-full border border-dashed border-[#8F00B5]/50 py-1.5 text-[11px] font-bold text-[#8F00B5] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5" />
                Simular prazo de 2 dias sem resposta
              </button>
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
