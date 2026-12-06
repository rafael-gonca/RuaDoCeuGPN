"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { todayIso } from "@/lib/format";
import { CATEGORIAS_DESPESA } from "@/data/options";
import type { CategoriaDespesa } from "@/types/domain";

export default function NovaDespesaPage() {
  const router = useRouter();
  const { state, currentUser, registerExpense } = useAppStore();
  const frenteId = currentUser?.frenteId ?? state.frentes[0]?.id ?? "frente-laranjeiras";

  const [data, setData] = useState(todayIso());
  const [eventoId, setEventoId] = useState("");
  const [showOtherFrenteEvt, setShowOtherFrenteEvt] = useState(false);
  const [categoria, setCategoria] = useState<CategoriaDespesa>("Lanche");
  const [valor, setValor] = useState("75");
  const [descricao, setDescricao] = useState("");
  const [comprovanteNome, setComprovanteNome] = useState("");
  const [semComprovante, setSemComprovante] = useState(false);
  const [erro, setErro] = useState("");

  const eventosLista = showOtherFrenteEvt
    ? state.eventos
    : state.eventos.filter((e) => e.frenteId === frenteId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const res = registerExpense({
      frenteId,
      data,
      valor: Number(valor),
      categoria,
      descricao,
      comprovanteNome,
      semComprovante,
      eventoId: eventoId || undefined,
    });
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    router.push("/despesas");
  };

  return (
    <MobileShell variant="back" backHref="/despesas" backTitle="Registro de despesa">
      <AccessGuard screenId="T18">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Registro de despesa</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="desp-data" className="bb-label">
                  Data *
                </label>
                <input
                  id="desp-data"
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="desp-cat" className="bb-label">
                  Categoria *
                </label>
                <select
                  id="desp-cat"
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
              <div className="flex items-center justify-between">
                <label htmlFor="desp-evt" className="bb-label">
                  Evento vinculado (opcional)
                </label>
                <button
                  type="button"
                  onClick={() => setShowOtherFrenteEvt((prev) => !prev)}
                  className="text-[10px] font-bold text-[#1E6DF6] underline cursor-pointer mb-1"
                >
                  {showOtherFrenteEvt
                    ? "Filtrar eventos da frente"
                    : "Exibir evento de outra frente"}
                </button>
              </div>
              <select
                id="desp-evt"
                value={eventoId}
                onChange={(e) => setEventoId(e.target.value)}
                className="bb-input text-xs"
              >
                <option value="">Sem vínculo específico (despesa geral da frente)</option>
                {eventosLista.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome} {e.frenteId !== frenteId ? "(Outra frente)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="desp-val" className="bb-label">
                Valor (R$) *
              </label>
              <input
                id="desp-val"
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
              <label htmlFor="desp-desc" className="bb-label">
                Descrição da despesa / Informações adicionais *
              </label>
              <textarea
                id="desp-desc"
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex.: Compra de lanches para sábado"
                className="bb-input"
              />
            </div>

            <div className="rounded-xl border border-[#DCE5F2] p-3 space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
                <input
                  type="checkbox"
                  checked={semComprovante}
                  onChange={(e) => setSemComprovante(e.target.checked)}
                  className="h-4 w-4 accent-[#1E6DF6]"
                />
                Despesa sem comprovante fiscal (será destacada no relatório)
              </label>

              {!semComprovante && (
                <div className="flex gap-2">
                  <input
                    value={comprovanteNome}
                    onChange={(e) => setComprovanteNome(e.target.value)}
                    placeholder="Comprovante (opcional)"
                    className="bb-input min-h-9 py-1 text-xs"
                  />
                  <label className="bb-btn-outline min-h-9 px-3 py-1 text-xs shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Anexar</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setComprovanteNome(f.name);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {erro && (
              <div
                role="alert"
                className="rounded-xl border border-[#EF2F15]/30 bg-red-50 p-3 text-xs font-semibold text-[#EF2F15]"
              >
                {erro}
              </div>
            )}

            <button type="submit" className="bb-btn-primary w-full text-xs">
              Validar Vínculo e Salvar Despesa
            </button>
          </form>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
