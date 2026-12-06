"use client";

import React, { useCallback, useMemo, useState } from "react";
import { CheckCircle2, Clock, FileDown, RotateCcw, Send } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import {
  CategoryPieChart,
  MonthlyBarChart,
  MonthlyLineChart,
  type MonthlyPoint,
  type PieSlice,
} from "@/components/BubbleCharts";
import { useAppStore } from "@/store/app-store";
import { formatCurrencyBRL } from "@/lib/format";
import { generateAccountabilityPdf } from "@/lib/pdf-report";
import type { PrestacaoStatus } from "@/types/domain";

const PRESTACAO_LABEL: Record<PrestacaoStatus, string> = {
  em_conferencia: "Em conferência",
  gerado: "Relatório gerado",
  enviado_contador: "Enviado ao contador",
  correcao_solicitada: "Correção solicitada",
  concluida: "Concluída",
  prazo_esgotado: "Prazo esgotado",
};

const MONTH_NAMES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const PIE_PALETTE = ["#EF4444", "#06B6D4", "#F59E0B", "#2EA84A", "#1E6DF6", "#8F00B5", "#64748B"];

export default function RelatoriosPage() {
  const {
    state,
    currentUser,
    generateAccountabilityReport,
    sendReportToAccountant,
    simulateAccountantConfirm,
    simulateAccountantCorrection,
    simulateAccountantTimeout,
  } = useAppStore();

  const isCoord = currentUser?.role === "COORDENACAO";
  const currentYear = new Date().getFullYear();

  const [anoFiltro, setAnoFiltro] = useState<number>(currentYear);
  const [frenteFiltro, setFrenteFiltro] = useState<string>(
    isCoord ? "TODAS" : currentUser?.frenteId ?? "frente-laranjeiras"
  );
  const [obsCorrecao, setObsCorrecao] = useState("");

  const effectiveFrente = isCoord
    ? frenteFiltro
    : currentUser?.frenteId ?? "frente-laranjeiras";

  const scopeMatches = useCallback(
    (fId: string) => effectiveFrente === "TODAS" || fId === effectiveFrente,
    [effectiveFrente]
  );

  const totalVoluntarios = useMemo(
    () =>
      state.voluntarios.filter(
        (v) => v.statusSolicitacao === "aprovada" && scopeMatches(v.frenteId)
      ).length,
    [state.voluntarios, scopeMatches]
  );

  const totalCriancas = useMemo(
    () => state.criancas.filter((c) => scopeMatches(c.frenteId)).length,
    [state.criancas, scopeMatches]
  );

  const doacoesFiltradas = useMemo(
    () =>
      state.doacoes.filter(
        (d) => Number(d.data.slice(0, 4)) === anoFiltro && scopeMatches(d.frenteId)
      ),
    [state.doacoes, anoFiltro, scopeMatches]
  );

  const eventosFiltrados = useMemo(
    () =>
      state.eventos.filter(
        (e) => Number(e.data.slice(0, 4)) === anoFiltro && scopeMatches(e.frenteId)
      ),
    [state.eventos, anoFiltro, scopeMatches]
  );

  const despesasFiltradas = useMemo(
    () =>
      state.despesas.filter(
        (d) => Number(d.data.slice(0, 4)) === anoFiltro && scopeMatches(d.frenteId)
      ),
    [state.despesas, anoFiltro, scopeMatches]
  );

  // Série mensal de Doações (quantidade total de itens + aportes)
  const doacoesMensais: MonthlyPoint[] = useMemo(() => {
    const counts = Array(12).fill(0);
    for (const d of doacoesFiltradas) {
      const m = Number(d.data.slice(5, 7)) - 1;
      if (m < 0 || m > 11) continue;
      if (d.tipo === "dinheiro") counts[m] += 1;
      else counts[m] += (d.itens ?? []).reduce((acc, i) => acc + i.quantidade, 0);
    }
    return counts
      .map((value, idx) => ({ label: MONTH_NAMES[idx], value }))
      .filter((pt, idx) => pt.value > 0 || idx <= new Date().getMonth());
  }, [doacoesFiltradas]);

  const doacoesPorCategoria: PieSlice[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of doacoesFiltradas) {
      if (d.tipo === "dinheiro") {
        map.set("Dinheiro", (map.get("Dinheiro") ?? 0) + 1);
      } else {
        for (const it of d.itens ?? []) {
          map.set(it.categoria, (map.get(it.categoria) ?? 0) + it.quantidade);
        }
      }
    }
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value,
      color: PIE_PALETTE[i % PIE_PALETTE.length],
    }));
  }, [doacoesFiltradas]);

  const totalItensDoacoes = doacoesPorCategoria.reduce((a, b) => a + b.value, 0);

  const eventosMensais: MonthlyPoint[] = useMemo(() => {
    const counts = Array(12).fill(0);
    for (const e of eventosFiltrados) {
      const m = Number(e.data.slice(5, 7)) - 1;
      if (m >= 0 && m <= 11) counts[m] += 1;
    }
    return counts
      .map((value, idx) => ({ label: MONTH_NAMES[idx], value }))
      .filter((pt, idx) => pt.value > 0 || idx <= new Date().getMonth());
  }, [eventosFiltrados]);

  const despesasMensais: MonthlyPoint[] = useMemo(() => {
    const sums = Array(12).fill(0);
    for (const d of despesasFiltradas) {
      const m = Number(d.data.slice(5, 7)) - 1;
      if (m >= 0 && m <= 11) sums[m] += d.valor;
    }
    return sums
      .map((value, idx) => ({ label: MONTH_NAMES[idx], value: Math.round(value) }))
      .filter((pt, idx) => pt.value > 0 || idx <= new Date().getMonth());
  }, [despesasFiltradas]);

  const despesasPorCategoria: PieSlice[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of despesasFiltradas) {
      map.set(d.categoria, (map.get(d.categoria) ?? 0) + d.valor);
    }
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value: Math.round(value),
      color: PIE_PALETTE[i % PIE_PALETTE.length],
    }));
  }, [despesasFiltradas]);

  const totalDespesas = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0);
  const frenteNome =
    effectiveFrente === "TODAS"
      ? "Todas as frentes"
      : state.frentes.find((f) => f.id === effectiveFrente)?.nome ?? effectiveFrente;

  const cicloAtual = state.prestacoes.find(
    (c) => c.ano === anoFiltro && c.frenteId === effectiveFrente
  );

  const handleGeneratePdf = () => {
    generateAccountabilityReport(anoFiltro, effectiveFrente);
    generateAccountabilityPdf({
      ano: anoFiltro,
      frenteNome,
      geradoPor: currentUser?.nome ?? "Líder",
      doacoes: doacoesFiltradas,
      despesas: despesasFiltradas,
      estoque: state.estoque,
      frentes: state.frentes,
    });
  };

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T19">
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[#1c2434]">Relatório</h1>

          {/* Filtros Ano e Frente idênticos ao Bubble */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <label htmlFor="rel-ano" className="text-sm font-medium text-[#1c2434] w-14">
                Ano:
              </label>
              <input
                id="rel-ano"
                type="number"
                value={anoFiltro}
                onChange={(e) => setAnoFiltro(Number(e.target.value) || currentYear)}
                className="bb-input w-28 min-h-9 py-1.5 text-center"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="rel-frente" className="text-sm font-medium text-[#1c2434] w-14">
                Frente:
              </label>
              <select
                id="rel-frente"
                aria-label="Frente (Coordenação vê todas)"
                disabled={!isCoord}
                value={effectiveFrente}
                onChange={(e) => setFrenteFiltro(e.target.value)}
                className="bb-input min-h-9 py-1.5 text-xs disabled:bg-slate-100"
              >
                {isCoord && <option value="TODAS">Todas as frentes</option>}
                {state.frentes.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* KPIs centralizados idênticos ao Bubble */}
          <div className="py-2 text-center space-y-4">
            <div>
              <p className="text-sm font-medium text-[#1c2434]">Total de voluntários</p>
              <p className="text-4xl font-extrabold text-[#1c2434] mt-1">{totalVoluntarios}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-[#1c2434]">Total de crianças cadastradas</p>
              <p className="text-4xl font-extrabold text-[#1c2434] mt-1">{totalCriancas}</p>
            </div>
          </div>

          <hr className="border-[#8BB5F8]" />

          {/* Seção Doações */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#0C29AB]">Doações</h2>
            <MonthlyLineChart title="Quantidade mensal de doações" data={doacoesMensais} />
            <CategoryPieChart
              title="Doações por categoria"
              slices={doacoesPorCategoria}
              totalLabel="Total"
              totalDisplay={String(totalItensDoacoes)}
            />
          </section>

          <hr className="border-[#8BB5F8]" />

          {/* Seção Eventos */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#0C29AB]">Eventos</h2>
            <MonthlyBarChart title="Quantidade mensal de eventos" data={eventosMensais} />
            <div className="text-center">
              <p className="text-sm font-medium text-[#1c2434]">Total</p>
              <p className="text-4xl font-extrabold text-[#1c2434]">{eventosFiltrados.length}</p>
            </div>
          </section>

          <hr className="border-[#8BB5F8]" />

          {/* Seção Despesas */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#0C29AB]">Despesas</h2>
            <MonthlyBarChart
              title="Despesas mensais"
              data={despesasMensais}
              valuePrefix="R$ "
            />
            <CategoryPieChart
              title="Despesas por categoria"
              slices={despesasPorCategoria}
              totalLabel="Total"
              totalDisplay={formatCurrencyBRL(totalDespesas)}
            />
          </section>

          <hr className="border-[#8BB5F8]" />

          {/* Prestação de Contas em PDF e Envio ao Contador */}
          <section className="rounded-2xl border border-[#C9DDFD] bg-[#F4F8FF] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0C29AB]">Prestação de Contas e PDF</h2>
              <span className="rounded-full bg-white border border-[#C9DDFD] px-2.5 py-0.5 text-[10px] font-bold text-[#1E6DF6]">
                {cicloAtual ? PRESTACAO_LABEL[cicloAtual.status] : "Aguardando geração"}
              </span>
            </div>

            {cicloAtual?.observacaoContador && (
              <p className="rounded-xl bg-white p-2.5 text-xs font-semibold text-[#091747]">
                Retorno do contador: {cicloAtual.observacaoContador}
              </p>
            )}

            <button
              type="button"
              onClick={handleGeneratePdf}
              className="bb-btn-primary w-full min-h-10 py-2 text-xs"
            >
              <FileDown className="h-4 w-4" />
              Gerar Relatório PDF
            </button>

            {cicloAtual &&
              (cicloAtual.status === "gerado" || cicloAtual.status === "correcao_solicitada") && (
                <button
                  type="button"
                  onClick={() => sendReportToAccountant(anoFiltro, effectiveFrente)}
                  className="bb-btn-outline w-full min-h-10 py-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Enviar ao Contador
                </button>
              )}

            {cicloAtual && cicloAtual.status === "enviado_contador" && (
              <div className="rounded-xl border border-dashed border-[#8F00B5]/40 bg-white p-3 space-y-2">
                <p className="text-[11px] font-bold text-[#8F00B5]">
                  Simular retorno do contador (prazo 1 mês)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => simulateAccountantConfirm(cicloAtual.id)}
                    className="rounded-full bg-[#2EA84A] py-1.5 text-[11px] font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Contador Confirmou
                  </button>
                  <button
                    type="button"
                    onClick={() => simulateAccountantTimeout(cicloAtual.id)}
                    className="rounded-full bg-[#8F00B5] py-1.5 text-[11px] font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Prazo Esgotado
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    value={obsCorrecao}
                    onChange={(e) => setObsCorrecao(e.target.value)}
                    placeholder="Motivo se solicitar correção..."
                    className="bb-input min-h-8 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      simulateAccountantCorrection(
                        cicloAtual.id,
                        obsCorrecao || "Revisar comprovantes antes do reenvio."
                      )
                    }
                    className="rounded-full bg-[#EF2F15] px-3 py-1 text-[11px] font-bold text-white shrink-0 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Correção
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
