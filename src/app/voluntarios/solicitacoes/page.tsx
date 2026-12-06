"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";

export default function SolicitacoesPage() {
  const {
    state,
    currentUser,
    approveVolunteer,
    rejectVolunteer,
    simulateP01LeaderTimeout,
  } = useAppStore();
  const [motivos, setMotivos] = useState<Record<string, string>>({});

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const solicitacoes = useMemo(
    () =>
      state.voluntarios.filter(
        (v) =>
          visibleFrentes.includes(v.frenteId) &&
          (v.role === "CANDIDATO" || v.statusSolicitacao !== "aprovada")
      ),
    [state.voluntarios, visibleFrentes]
  );

  return (
    <MobileShell variant="back" backHref="/voluntarios" backTitle="Solicitações">
      <AccessGuard screenId="T05">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Solicitações de Voluntariado</h1>

          {solicitacoes.map((v) => {
            const certValid = v.certidao.status === "valida";
            const isEmEspera = v.statusSolicitacao === "em_espera";
            return (
              <div key={v.id} className="bb-list-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#091747]">{v.nome}</h2>
                    <p className="text-[11px] text-[#6B7B93]">{v.email} · {v.telefone}</p>
                    <p className="text-[11px] text-[#6B93D6]">
                      Enviada em {formatDateBR(v.dataSolicitacao)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      certValid
                        ? "bg-emerald-100 text-[#2EA84A]"
                        : "bg-amber-100 text-[#B86300]"
                    }`}
                  >
                    {certValid ? "Certidão válida" : "Certidão pendente"}
                  </span>
                </div>

                {!certValid && (
                  <Link
                    href={`/voluntarios/certidao?id=${v.id}`}
                    className="bb-btn-outline w-full min-h-9 py-1.5 text-xs"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Conferir / Validar Certidão
                  </Link>
                )}

                {isEmEspera && (
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={!certValid}
                      onClick={() => approveVolunteer(v.id)}
                      className="bb-btn-primary w-full min-h-9 py-1.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aprovar Voluntário
                    </button>

                    <div className="flex gap-2">
                      <input
                        value={motivos[v.id] ?? ""}
                        onChange={(e) =>
                          setMotivos((prev) => ({ ...prev, [v.id]: e.target.value }))
                        }
                        placeholder="Motivo se recusar..."
                        className="bb-input min-h-9 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          rejectVolunteer(
                            v.id,
                            motivos[v.id] || "Perfil não aprovado para o momento."
                          )
                        }
                        className="rounded-full bg-[#EF2F15] px-3 py-1.5 text-[11px] font-bold text-white shrink-0 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Recusar
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => simulateP01LeaderTimeout(v.id)}
                      className="w-full rounded-full border border-dashed border-[#8F00B5]/50 py-1.5 text-[11px] font-bold text-[#8F00B5] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Simular 1 mês sem resposta
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {solicitacoes.length === 0 && (
            <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
              Nenhuma solicitação pendente.
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
