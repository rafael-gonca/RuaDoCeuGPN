"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { CATEGORIAS_DESPESA } from "@/data/options";
import type { CategoriaDespesa } from "@/types/domain";

export default function EditarDespesaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, updateExpense } = useAppStore();
  const despesa = state.despesas.find((d) => d.id === id);

  const [data, setData] = useState(despesa?.data ?? "");
  const [categoria, setCategoria] = useState<CategoriaDespesa>(despesa?.categoria ?? "Lanche");
  const [valor, setValor] = useState(String(despesa?.valor ?? "0"));
  const [descricao, setDescricao] = useState(despesa?.descricao ?? "");
  const [eventoId, setEventoId] = useState(despesa?.eventoId ?? "");
  const [semComprovante, setSemComprovante] = useState(despesa?.semComprovante ?? false);
  const [saved, setSaved] = useState(false);

  if (!despesa) {
    return (
      <MobileShell variant="back" backHref="/despesas">
        <AccessGuard screenId="T18">
          <p className="text-xs text-[#6B7B93] text-center py-6">Despesa não encontrada.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const eventosFrente = state.eventos.filter((e) => e.frenteId === despesa.frenteId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateExpense(despesa.id, {
      data,
      categoria,
      valor: Number(valor),
      descricao,
      semComprovante,
      comprovanteNome: despesa.comprovanteNome,
      eventoId: eventoId || undefined,
    });
    if (res.ok) setSaved(true);
  };

  return (
    <MobileShell variant="back" backHref={`/despesas/${despesa.id}`} backTitle="Editar despesa">
      <AccessGuard screenId="T18">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Editar despesa</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ed-d-data" className="bb-label">
                  Data
                </label>
                <input
                  id="ed-d-data"
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="ed-d-cat" className="bb-label">
                  Categoria
                </label>
                <select
                  id="ed-d-cat"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as CategoriaDespesa)}
                  className="bb-input text-xs"
                >
                  {CATEGORIAS_DESPESA.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ed-d-evt" className="bb-label">
                Evento relacionado
              </label>
              <select
                id="ed-d-evt"
                value={eventoId}
                onChange={(e) => setEventoId(e.target.value)}
                className="bb-input text-xs"
              >
                <option value="">Sem vínculo específico</option>
                {eventosFrente.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ed-d-val" className="bb-label">
                Valor (R$)
              </label>
              <input
                id="ed-d-val"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ed-d-desc" className="bb-label">
                Informações adicionais
              </label>
              <textarea
                id="ed-d-desc"
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="bb-input"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
              <input
                type="checkbox"
                checked={semComprovante}
                onChange={(e) => setSemComprovante(e.target.checked)}
                className="h-4 w-4 accent-[#1E6DF6]"
              />
              Sem comprovante fiscal
            </label>

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar alterações
            </button>
          </form>
        </div>

        <SuccessPopup
          open={saved}
          title="Despesa atualizada!"
          message="Os dados da despesa foram salvos."
          primaryLabel="Ver despesa"
          onPrimary={() => router.push(`/despesas/${despesa.id}`)}
        />
      </AccessGuard>
    </MobileShell>
  );
}
