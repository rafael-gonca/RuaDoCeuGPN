"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Pencil,
  Users,
  XCircle,
} from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";

export default function VisualizarEventoPage() {
  const { id } = useParams<{ id: string }>();
  const {
    state,
    currentUser,
    markEventProgrammed,
    simulateP03EveReminder,
    closeEvent,
    cancelEvent,
  } = useAppStore();

  const [motivoCancel, setMotivoCancel] = useState("");
  const evt = state.eventos.find((e) => e.id === id);

  if (!evt) {
    return (
      <MobileShell variant="back" backHref="/eventos" backTitle="Evento">
        <AccessGuard screenId="T11">
          <p className="text-xs text-[#6B7B93] text-center py-6">Evento não encontrado.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const frenteNome = state.frentes.find((f) => f.id === evt.frenteId)?.nome ?? evt.frenteId;
  const confirmados = evt.escalacoes.filter((s) => s.status === "confirmado").length;
  const isLeader = currentUser?.role === "LIDER";

  return (
    <MobileShell variant="back" backHref="/eventos" backTitle="Evento">
      <AccessGuard screenId="T11">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#1c2434] leading-snug">{evt.nome}</h1>
              <p className="text-xs text-[#6B7B93] mt-0.5">
                {frenteNome} · {evt.especial ? "Evento especial" : "Semanal"}
              </p>
            </div>
            {isLeader && evt.status !== "cancelado" && (
              <Link
                href={`/eventos/${evt.id}/editar`}
                className="bb-btn-outline min-h-9 px-3 py-1.5 text-xs shrink-0"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Link>
            )}
          </div>

          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[#6B7B93]">Data</p>
                <p className="font-bold text-[#091747]">{formatDateBR(evt.data)}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Horário</p>
                <p className="font-bold text-[#091747]">{evt.horario}</p>
              </div>
            </div>
            <div>
              <p className="text-[#6B7B93]">Local</p>
              <p className="font-semibold text-[#1c2434]">{evt.local}</p>
            </div>
            <div>
              <p className="text-[#6B7B93]">Programação</p>
              <p className="font-semibold text-[#1c2434] leading-relaxed">{evt.programacao}</p>
            </div>
          </div>

          {/* Cards Bubble: Imagens, Pauta e Escala */}
          <div className="space-y-2.5">
            <Link
              href={`/eventos/${evt.id}/imagens`}
              className="bb-list-card flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Camera className="h-5 w-5 text-[#1E6DF6]" />
                <div>
                  <p className="text-sm font-bold text-[#1E6DF6]">Imagens</p>
                  <p className="text-[11px] text-[#6B93D6]">
                    Adicione ou visualize as imagens ({evt.imagens.length})
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
            </Link>

            {currentUser?.role !== "COORDENACAO" && evt.status !== "cancelado" && (
              <>
                <Link
                  href={`/eventos/${evt.id}/pauta`}
                  className="bb-list-card flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <ClipboardCheck className="h-5 w-5 text-[#1E6DF6]" />
                    <div>
                      <p className="text-sm font-bold text-[#1E6DF6]">Pauta (Chamada)</p>
                      <p className="text-[11px] text-[#6B93D6]">
                        {evt.pautaSalvaEm
                          ? `Gravada em ${formatDateBR(evt.pautaSalvaEm)}`
                          : "Faça ou visualize a pauta do evento"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
                </Link>

                <Link
                  href={`/eventos/${evt.id}/escala`}
                  className="bb-list-card flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-[#1E6DF6]" />
                    <div>
                      <p className="text-sm font-bold text-[#1E6DF6]">Escala de voluntários</p>
                      <p className="text-[11px] text-[#6B93D6]">
                        {confirmados}/{evt.escalacoes.length} confirmado(s)
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
                </Link>
              </>
            )}
          </div>

          {isLeader && evt.status !== "cancelado" && (
            <div className="rounded-2xl border border-[#DCE5F2] p-4 space-y-2.5">
              {(evt.status === "em_planejamento" || evt.status === "aguardando_escala") && (
                <button
                  type="button"
                  onClick={() => markEventProgrammed(evt.id)}
                  className="bb-btn-primary w-full text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Marcar como Programado
                </button>
              )}

              {evt.status === "programado" && (
                <>
                  <button
                    type="button"
                    onClick={() => simulateP03EveReminder(evt.id)}
                    className="bb-btn-outline w-full text-xs"
                  >
                    Enviar Lembrete de Véspera
                  </button>
                  <button
                    type="button"
                    onClick={() => closeEvent(evt.id)}
                    className="w-full rounded-full bg-[#2EA84A] py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Revisar Chamada e Encerrar Evento
                  </button>
                </>
              )}

              {evt.status !== "encerrado" && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    value={motivoCancel}
                    onChange={(e) => setMotivoCancel(e.target.value)}
                    placeholder="Motivo do cancelamento..."
                    className="bb-input min-h-9 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => cancelEvent(evt.id, motivoCancel)}
                    className="rounded-full bg-[#EF2F15] px-3 py-1.5 text-[11px] font-bold text-white shrink-0 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
