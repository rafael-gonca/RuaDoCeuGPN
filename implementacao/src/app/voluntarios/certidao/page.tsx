"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, Upload, XCircle } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { daysUntil, formatDateBR, todayIso } from "@/lib/format";
import { getVisibleFrenteIds, roleLabel } from "@/lib/permissions";
import type { CertidaoStatus, SolicitacaoStatus } from "@/types/domain";

const CERTIDAO_LABEL: Record<CertidaoStatus, string> = {
  em_validacao: "Em validação",
  valida: "Válida",
  invalida: "Inválida",
  vencida: "Vencida",
};

const SOLICITACAO_LABEL: Record<SolicitacaoStatus, string> = {
  em_espera: "Em espera",
  aprovada: "Aprovada",
  reprovada: "Reprovada",
  expirada: "Expirada",
};

function CertidaoContent() {
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const {
    state,
    currentUser,
    validateCertificate,
    submitRenewedCertificate,
    simulateP01CertWarning7Days,
    simulateP01CertExpired,
  } = useAppStore();

  const isLeaderOrCoord = currentUser?.role === "LIDER" || currentUser?.role === "COORDENACAO";
  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const manageableList = useMemo(() => {
    if (!currentUser) return [];
    if (!isLeaderOrCoord) return [currentUser];
    return state.voluntarios.filter((v) => visibleFrentes.includes(v.frenteId));
  }, [currentUser, isLeaderOrCoord, state.voluntarios, visibleFrentes]);

  const [selectedId, setSelectedId] = useState<string>(
    requestedId || currentUser?.id || manageableList[0]?.id || ""
  );

  const activeTarget =
    manageableList.find((v) => v.id === selectedId) ??
    manageableList.find((v) => v.id === requestedId) ??
    currentUser ??
    manageableList[0];

  const [arquivoNome, setArquivoNome] = useState("certidao_renovada_tj_es.pdf");
  const [dataEmissao, setDataEmissao] = useState(todayIso());
  const [observacao, setObservacao] = useState("");

  if (!activeTarget) return null;

  const dias = daysUntil(activeTarget.certidao.dataVencimento);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[#1c2434]">Certidão Negativa Criminal</h1>

      {isLeaderOrCoord && (
        <div className="space-y-1">
          <label htmlFor="cert-vol-select" className="bb-label">
            Selecionar voluntário ou candidato
          </label>
          <select
            id="cert-vol-select"
            value={activeTarget.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bb-input text-xs font-semibold"
          >
            {manageableList.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nome} — Certidão: {CERTIDAO_LABEL[v.certidao.status]}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Status atual */}
      <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-[#1E6DF6]">
              {roleLabel(activeTarget.role)} · {SOLICITACAO_LABEL[activeTarget.statusSolicitacao]}
            </p>
            <h2 className="text-base font-bold text-[#091747]">{activeTarget.nome}</h2>
            <p className="text-xs text-[#6B7B93]">{activeTarget.email}</p>
          </div>
          {activeTarget.certidao.status === "valida" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-[#2EA84A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Válida ({dias}d)
            </span>
          ) : activeTarget.certidao.status === "em_validacao" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-[#B86300]">
              <Clock className="h-3.5 w-3.5" />
              Em validação
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-[#EF2F15]">
              <ShieldAlert className="h-3.5 w-3.5" />
              {CERTIDAO_LABEL[activeTarget.certidao.status]}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-[#6B7B93]">Arquivo</p>
            <p className="font-semibold text-[#1c2434] truncate">
              {activeTarget.certidao.arquivoNome}
            </p>
          </div>
          <div>
            <p className="text-[#6B7B93]">Vencimento (90 dias)</p>
            <p className="font-semibold text-[#1c2434]">
              {formatDateBR(activeTarget.certidao.dataVencimento)}
            </p>
          </div>
        </div>

        {isLeaderOrCoord && (
          <div className="pt-2 border-t border-[#DCE5F2] space-y-2">
            <input
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Observação da análise (opcional)..."
              className="bb-input min-h-9 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => validateCertificate(activeTarget.id, true, observacao)}
                className="rounded-full bg-[#2EA84A] py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Validar Certidão
              </button>
              <button
                type="button"
                onClick={() =>
                  validateCertificate(
                    activeTarget.id,
                    false,
                    observacao || "Documento ilegível ou inválido."
                  )
                }
                className="rounded-full bg-[#EF2F15] py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5" />
                Invalidar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Envio de certidão renovada */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitRenewedCertificate(activeTarget.id, arquivoNome, dataEmissao);
        }}
        className="rounded-2xl border border-[#DCE5F2] p-4 space-y-3"
      >
        <h2 className="text-sm font-bold text-[#091747]">Enviar certidão renovada</h2>
        <div className="flex gap-2">
          <input
            required
            value={arquivoNome}
            onChange={(e) => setArquivoNome(e.target.value)}
            className="bb-input min-h-9 py-1.5 text-xs"
          />
          <label className="bb-btn-outline min-h-9 px-3 py-1 text-xs shrink-0">
            <Upload className="h-3.5 w-3.5" />
            <span>Arquivo</span>
            <input
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setArquivoNome(f.name);
              }}
            />
          </label>
        </div>

        <div>
          <label htmlFor="cert-nova-data" className="bb-label">
            Nova data de emissão
          </label>
          <input
            id="cert-nova-data"
            type="date"
            required
            value={dataEmissao}
            onChange={(e) => setDataEmissao(e.target.value)}
            className="bb-input min-h-9 py-1.5 text-xs"
          />
        </div>

        <button type="submit" className="bb-btn-primary w-full min-h-10 text-xs">
          Enviar certidão para validação
        </button>
      </form>

      {isLeaderOrCoord && (
        <div className="rounded-2xl border border-dashed border-[#8F00B5]/40 bg-[#FAF5FF] p-3.5 space-y-2">
          <p className="text-[11px] font-bold text-[#8F00B5]">Simulação de prazos (90 dias)</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => simulateP01CertWarning7Days(activeTarget.id)}
              className="rounded-full bg-[#FFB505] py-1.5 text-[11px] font-bold text-white cursor-pointer"
            >
              Simular aviso 7 dias
            </button>
            <button
              type="button"
              onClick={() => simulateP01CertExpired(activeTarget.id)}
              className="rounded-full bg-[#EF2F15] py-1.5 text-[11px] font-bold text-white cursor-pointer"
            >
              Simular vencida
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CertidaoPage() {
  return (
    <MobileShell variant="back" backHref="/voluntarios" backTitle="Certidões">
      <AccessGuard screenId="T06">
        <Suspense fallback={<p className="text-xs text-[#6B7B93] py-6">Carregando...</p>}>
          <CertidaoContent />
        </Suspense>
      </AccessGuard>
    </MobileShell>
  );
}
