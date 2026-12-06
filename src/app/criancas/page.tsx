"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Baby, Calendar, CheckCircle2, Clock, FileText, Plus } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";
import { TAMANHOS_ROUPA } from "@/data/options";
import type { VisitanteStatusP02 } from "@/types/domain";

const VISITANTE_STATUS_LABEL: Record<VisitanteStatusP02, string> = {
  visitante: "Visitante",
  ficha_entregue: "Ficha entregue",
  ficha_devolvida: "Ficha devolvida",
  ficha_incompleta: "Ficha incompleta",
  cadastrada: "Cadastrada",
  encerrado_prazo: "Encerrado por prazo",
};

export default function CriancasPage() {
  const {
    state,
    currentUser,
    deliverPaperFormToVisitor,
    simulateFamilyReturnsForm,
    simulateP02FormTimeout,
  } = useAppStore();

  const [tab, setTab] = useState<"cadastradas" | "visitantes">("cadastradas");
  const [nome, setNome] = useState("");
  const [sexo, setSexo] = useState<"" | "Feminino" | "Masculino">("");
  const [calcado, setCalcado] = useState("");
  const [blusa, setBlusa] = useState("");
  const [calca, setCalca] = useState("");

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const criancasFrente = useMemo(() => {
    const q = nome.trim().toLowerCase();
    const qShoe = calcado.trim().toLowerCase();
    return state.criancas.filter((c) => {
      if (!visibleFrentes.includes(c.frenteId)) return false;
      if (q && !c.nome.toLowerCase().includes(q)) return false;
      if (sexo && c.sexo !== sexo) return false;
      if (qShoe && !c.tamanhoCalcado.toLowerCase().includes(qShoe)) return false;
      if (blusa && c.tamanhoBlusaVestido !== blusa) return false;
      if (calca && c.tamanhoCalcaSaia !== calca) return false;
      return true;
    });
  }, [state.criancas, visibleFrentes, nome, sexo, calcado, blusa, calca]);

  const visitantesFrente = useMemo(
    () =>
      state.visitantes.filter(
        (v) => visibleFrentes.includes(v.frenteId) && v.statusCadastroP02 !== "cadastrada"
      ),
    [state.visitantes, visibleFrentes]
  );

  const frenteName = (frenteId: string) =>
    state.frentes.find((f) => f.id === frenteId)?.nome ?? frenteId;

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T07">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-[#1c2434]">Crianças</h1>
            </div>
            <p className="text-xs font-semibold text-[#6B7B93] text-right">
              Total: {tab === "cadastradas" ? criancasFrente.length : visitantesFrente.length}
            </p>
          </div>

          {/* Abas Cadastradas vs Visitantes Recorrentes */}
          <div className="grid grid-cols-2 gap-2 rounded-full bg-[#F1F6FF] p-1 border border-[#C9DDFD]">
            <button
              type="button"
              onClick={() => setTab("cadastradas")}
              className={`rounded-full py-2 text-xs font-bold transition-colors cursor-pointer ${
                tab === "cadastradas" ? "bg-[#1E6DF6] text-white" : "text-[#1E6DF6]"
              }`}
            >
              Cadastradas ({criancasFrente.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("visitantes")}
              className={`rounded-full py-2 text-xs font-bold transition-colors cursor-pointer ${
                tab === "visitantes" ? "bg-[#1E6DF6] text-white" : "text-[#1E6DF6]"
              }`}
            >
              Visitantes ({visitantesFrente.length})
            </button>
          </div>

          {tab === "cadastradas" ? (
            <>
              {/* 5 Filtros idênticos ao Bubble listar_criancas */}
              <div className="space-y-2">
                <input
                  type="search"
                  aria-label="Nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome"
                  className="bb-input"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Sexo"
                    value={sexo}
                    onChange={(e) => setSexo(e.target.value as "" | "Feminino" | "Masculino")}
                    className="bb-input"
                  >
                    <option value="">Sexo</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Masculino">Masculino</option>
                  </select>
                  <input
                    type="text"
                    aria-label="N° do calçado"
                    value={calcado}
                    onChange={(e) => setCalcado(e.target.value)}
                    placeholder="N° do calçado"
                    className="bb-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Tam. blusa/vestido"
                    value={blusa}
                    onChange={(e) => setBlusa(e.target.value)}
                    className="bb-input"
                  >
                    <option value="">Tam. blusa/vestido</option>
                    {TAMANHOS_ROUPA.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Tam. calça/saia"
                    value={calca}
                    onChange={(e) => setCalca(e.target.value)}
                    className="bb-input"
                  >
                    <option value="">Tam. calça/saia</option>
                    {TAMANHOS_ROUPA.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {currentUser?.role !== "COORDENACAO" && (
                <Link href="/criancas/cadastro" className="bb-btn-primary w-full text-xs">
                  <Plus className="h-4 w-4" />
                  Cadastrar criança
                </Link>
              )}

              <div className="space-y-2.5">
                {criancasFrente.map((c) => (
                  <Link key={c.id} href={`/criancas/${c.id}`} className="block bb-list-card">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                        <Baby className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#1E6DF6] truncate">{c.nome}</p>
                          {!c.ativo && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              Inativa
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6B93D6]">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>{formatDateBR(c.dataNascimento)}</span>
                          <span>·</span>
                          <span>Blusa {c.tamanhoBlusaVestido}</span>
                          <span>·</span>
                          <span>Calçado {c.tamanhoCalcado}</span>
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}

                {criancasFrente.length === 0 && (
                  <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                    Nenhuma criança encontrada com esses filtros.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[#6B7B93]">
                Visitante com 4 presenças consecutivas (1 mês) torna-se recorrente para entrega da
                ficha em papel.
              </p>

              {visitantesFrente.map((v) => (
                <div key={v.id} className="bb-list-card space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1E6DF6]">{v.nome}</p>
                      <p className="text-[11px] text-[#6B7B93]">
                        {frenteName(v.frenteId)} · Presenças: {v.presencasConsecutivas}/4
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        v.recorrente
                          ? "bg-emerald-100 text-[#2EA84A]"
                          : "bg-slate-200 text-[#6B7B93]"
                      }`}
                    >
                      {v.recorrente ? "Recorrente" : "Em observação"}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#091747]">
                    Situação: {VISITANTE_STATUS_LABEL[v.statusCadastroP02]}
                    {v.observacaoFicha ? ` — ${v.observacaoFicha}` : ""}
                  </p>

                  {currentUser?.role !== "COORDENACAO" && (
                    <div className="flex flex-col gap-2 pt-1">
                      {v.recorrente &&
                        (v.statusCadastroP02 === "visitante" ||
                          v.statusCadastroP02 === "encerrado_prazo") && (
                          <button
                            type="button"
                            onClick={() => deliverPaperFormToVisitor(v.id)}
                            className="bb-btn-primary w-full text-xs min-h-9 py-1.5"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Entregar Ficha
                          </button>
                        )}

                      {(v.statusCadastroP02 === "ficha_entregue" ||
                        v.statusCadastroP02 === "ficha_incompleta") && (
                        <div className="rounded-xl border border-dashed border-[#1E6DF6]/35 bg-white p-2.5 space-y-2">
                          <p className="text-[11px] font-semibold text-[#6B7B93]">
                            Simulação de retorno da família
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => simulateFamilyReturnsForm(v.id)}
                              className="rounded-full bg-[#2EA84A] px-2.5 py-1.5 text-[11px] font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Família Devolveu
                            </button>
                            <button
                              type="button"
                              onClick={() => simulateP02FormTimeout(v.id)}
                              className="rounded-full bg-[#8F00B5] px-2.5 py-1.5 text-[11px] font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Clock className="h-3.5 w-3.5" />
                              1 Mês s/ Retorno
                            </button>
                          </div>
                        </div>
                      )}

                      {v.statusCadastroP02 === "ficha_devolvida" && (
                        <Link
                          href={`/criancas/cadastro?visitanteId=${v.id}`}
                          className="bb-btn-primary w-full text-xs min-h-9 py-1.5"
                        >
                          Conferir Ficha e Cadastrar
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {visitantesFrente.length === 0 && (
                <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
                  Nenhum visitante pendente na frente.
                </div>
              )}
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
