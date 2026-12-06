"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";
import { STATUS_DOACAO } from "@/data/options";
import type { StatusDoacaoItem } from "@/types/domain";

export default function VisualizarDoacaoPage() {
  const { id } = useParams<{ id: string }>();
  const { state, currentUser, updateDonationItem } = useAppStore();
  const doacao = state.doacoes.find((d) => d.id === id);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQtd, setEditQtd] = useState("1");
  const [editStatus, setEditStatus] = useState<StatusDoacaoItem>("Em estoque");

  if (!doacao) {
    return (
      <MobileShell variant="back" backHref="/doacoes" backTitle="Doação">
        <AccessGuard screenId="T14">
          <p className="text-xs text-[#6B7B93] text-center py-6">Doação não encontrada.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const frenteNome = state.frentes.find((f) => f.id === doacao.frenteId)?.nome ?? doacao.frenteId;
  const prodLookup = (pid: string) => state.estoque.find((p) => p.id === pid);

  return (
    <MobileShell variant="back" backHref="/doacoes" backTitle="Detalhes da doação">
      <AccessGuard screenId="T14">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Resumo da doação</h1>

          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[#6B7B93]">Data</p>
                <p className="font-bold text-[#091747]">{formatDateBR(doacao.data)}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Frente</p>
                <p className="font-bold text-[#091747]">{frenteNome}</p>
              </div>
            </div>
            <div>
              <p className="text-[#6B7B93]">Tipo</p>
              <p className="font-semibold text-[#1c2434]">
                {doacao.tipo === "dinheiro"
                  ? `Financeira — ${formatCurrencyBRL(doacao.valor ?? 0)}`
                  : "Itens materiais"}
              </p>
            </div>
            {doacao.observacao && (
              <div>
                <p className="text-[#6B7B93]">Observação</p>
                <p className="font-semibold text-[#1c2434]">{doacao.observacao}</p>
              </div>
            )}
          </div>

          {doacao.tipo === "produtos" && (
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-[#091747]">Itens desta doação</h2>
              {(doacao.itens ?? []).map((item) => {
                const prod = prodLookup(item.produtoId);
                const isEditing = editingItemId === item.id;
                return (
                  <div key={item.id} className="bb-list-card space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1E6DF6]">
                          {prod?.descricao ?? item.produtoId}
                        </p>
                        <p className="text-[11px] text-[#6B93D6]">
                          Quantidade: {item.quantidade} · Status:{" "}
                          <strong className="text-[#091747]">{item.status}</strong>
                        </p>
                        {prod && (
                          <p className="text-[11px] text-[#6B7B93]">
                            Saldo atual em estoque: {prod.quantidadeEstoque} ({prod.unidade})
                          </p>
                        )}
                      </div>
                      {currentUser?.role !== "COORDENACAO" && !isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(item.id);
                            setEditQtd(String(item.quantidade));
                            setEditStatus(item.status);
                          }}
                          className="text-xs font-bold text-[#1E6DF6] cursor-pointer"
                        >
                          Editar
                        </button>
                      )}
                    </div>

                    {isEditing && (
                      <div className="rounded-xl bg-white p-3 border border-[#DCE5F2] space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min="1"
                            value={editQtd}
                            onChange={(e) => setEditQtd(e.target.value)}
                            className="bb-input min-h-9 py-1 text-xs"
                          />
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as StatusDoacaoItem)}
                            className="bb-input min-h-9 py-1 text-xs"
                          >
                            {STATUS_DOACAO.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingItemId(null)}
                            className="bb-btn-outline min-h-9 py-1 text-xs"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateDonationItem(doacao.id, item.id, {
                                quantidade: Number(editQtd),
                                status: editStatus,
                              });
                              setEditingItemId(null);
                            }}
                            className="bb-btn-primary min-h-9 py-1 text-xs"
                          >
                            Salvar item
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
