"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Pencil } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";

export default function VisualizarDespesaPage() {
  const { id } = useParams<{ id: string }>();
  const { state, currentUser } = useAppStore();
  const despesa = state.despesas.find((d) => d.id === id);

  if (!despesa) {
    return (
      <MobileShell variant="back" backHref="/despesas" backTitle="Despesa">
        <AccessGuard screenId="T17">
          <p className="text-xs text-[#6B7B93] text-center py-6">Despesa não encontrada.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const evt = state.eventos.find((e) => e.id === despesa.eventoId);
  const frente = state.frentes.find((f) => f.id === despesa.frenteId);

  return (
    <MobileShell variant="back" backHref="/despesas" backTitle="Despesa">
      <AccessGuard screenId="T17">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-[#1c2434]">Detalhes da despesa</h1>
            {currentUser?.role !== "COORDENACAO" && (
              <Link
                href={`/despesas/${despesa.id}/editar`}
                className="bb-btn-outline min-h-9 px-3 py-1.5 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Link>
            )}
          </div>

          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Categoria</p>
                <p className="text-sm font-bold text-[#1E6DF6]">{despesa.categoria}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Valor</p>
                <p className="text-sm font-bold text-[#091747]">
                  {formatCurrencyBRL(despesa.valor)}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Data da despesa</p>
                <p className="font-semibold text-[#1c2434]">{formatDateBR(despesa.data)}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Frente</p>
                <p className="font-semibold text-[#1c2434]">{frente?.nome}</p>
              </div>
            </div>
            <div>
              <p className="text-[#6B7B93]">Evento relacionado</p>
              <p className="font-semibold text-[#1c2434]">{evt?.nome ?? "Despesa geral"}</p>
            </div>
            <div>
              <p className="text-[#6B7B93]">Informações adicionais</p>
              <p className="font-semibold text-[#1c2434]">{despesa.descricao}</p>
            </div>
            <div>
              <p className="text-[#6B7B93]">Comprovante</p>
              <p className="font-semibold text-[#1c2434]">
                {despesa.semComprovante
                  ? "Sem comprovante fiscal"
                  : despesa.comprovanteNome ?? "Não anexado"}
              </p>
            </div>
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
