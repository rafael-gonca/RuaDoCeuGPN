"use client";

import React, { useMemo, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { getVisibleFrenteIds } from "@/lib/permissions";

export default function RepasseDoacoesPage() {
  const { state, currentUser, registerRepasseOrWaitlist, confirmDelivery } = useAppStore();
  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const criancasFrente = state.criancas.filter((c) => visibleFrentes.includes(c.frenteId));
  const estoqueFrente = state.estoque.filter((p) => visibleFrentes.includes(p.frenteId));

  const [criancaId, setCriancaId] = useState(criancasFrente[0]?.id ?? "");
  const [produtoId, setProdutoId] = useState(estoqueFrente[0]?.id ?? "");
  const [quantidade, setQuantidade] = useState("1");
  const [necessidade, setNecessidade] = useState("");
  const [assistente, setAssistente] = useState("Assistente Social Carla");

  const activeFrenteId = currentUser?.frenteId ?? state.frentes[0]?.id ?? "frente-laranjeiras";
  const waitList = state.listaEspera.filter(
    (w) => visibleFrentes.includes(w.frenteId) && w.status !== "entregue"
  );
  const readyDeliveries = state.repasses.filter(
    (r) => visibleFrentes.includes(r.frenteId) && r.status === "pronto_entrega"
  );

  const childName = (id: string) => state.criancas.find((c) => c.id === id)?.nome ?? id;
  const prodName = (id: string) => state.estoque.find((p) => p.id === id)?.descricao ?? id;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerRepasseOrWaitlist({
      frenteId: activeFrenteId,
      criancaId: criancaId || criancasFrente[0]?.id || "",
      necessidadeIdentificada: necessidade,
      apoioAssistenteSocial: assistente,
      itens: [{ produtoId: produtoId || estoqueFrente[0]?.id || "", quantidade: Number(quantidade) }],
    });
    setNecessidade("");
  };

  return (
    <MobileShell variant="back" backHref="/doacoes" backTitle="Repasse e Fila">
      <AccessGuard screenId="T16">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Repasse às Famílias e Fila de Espera</h1>

          {currentUser?.role !== "COORDENACAO" && (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-3"
            >
              <div>
                <label htmlFor="rep-cri" className="bb-label">
                  Criança atendida *
                </label>
                <select
                  id="rep-cri"
                  value={criancaId}
                  onChange={(e) => setCriancaId(e.target.value)}
                  className="bb-input text-xs"
                >
                  {criancasFrente.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label htmlFor="rep-prod" className="bb-label">
                    Item solicitado *
                  </label>
                  <select
                    id="rep-prod"
                    value={produtoId}
                    onChange={(e) => setProdutoId(e.target.value)}
                    className="bb-input text-xs"
                  >
                    {estoqueFrente.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.descricao} (disp.: {p.quantidadeEstoque})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rep-qtd" className="bb-label">
                    Qtd *
                  </label>
                  <input
                    id="rep-qtd"
                    type="number"
                    min="1"
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                    className="bb-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rep-nec" className="bb-label">
                  Necessidade identificada *
                </label>
                <input
                  id="rep-nec"
                  required
                  value={necessidade}
                  onChange={(e) => setNecessidade(e.target.value)}
                  placeholder="Ex.: Suplementação infantil ou calçado escolar"
                  className="bb-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="rep-ass" className="bb-label">
                  Apoio social / responsável
                </label>
                <input
                  id="rep-ass"
                  value={assistente}
                  onChange={(e) => setAssistente(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>

              <button type="submit" className="bb-btn-primary w-full text-xs">
                Registrar repasse ou incluir na fila
              </button>
            </form>
          )}

          {readyDeliveries.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-[#091747]">Prontos para entrega</h2>
              {readyDeliveries.map((r) => (
                <div key={r.id} className="bb-list-card space-y-2 text-xs">
                  <p className="font-bold text-[#1E6DF6]">{childName(r.criancaId)}</p>
                  <p className="text-[#3a4a63]">
                    {r.itens.map((i) => `${i.quantidade}x ${prodName(i.produtoId)}`).join(", ")}
                  </p>
                  {currentUser?.role !== "COORDENACAO" && (
                    <button
                      type="button"
                      onClick={() => confirmDelivery(r.id)}
                      className="bb-btn-primary w-full min-h-9 py-1.5 text-xs"
                    >
                      Confirmar Entrega e Baixar Estoque
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#091747]">Fila de espera (ordem de chegada)</h2>
            {waitList.map((w) => (
              <div key={w.id} className="bb-list-card text-xs space-y-1">
                <p className="font-bold text-[#1E6DF6]">
                  {childName(w.criancaId)} — {w.quantidade}x {prodName(w.produtoId)}
                </p>
                <p className="text-[#6B7B93]">{w.necessidadeApoioSocial}</p>
                <p className="text-[11px] font-semibold text-[#B86300]">
                  {w.status === "pronto_entrega"
                    ? "Estoque reposto · pronto para entrega"
                    : "Aguardando reposição no estoque"}
                </p>
              </div>
            ))}
            {waitList.length === 0 && (
              <div className="bb-list-card text-center text-xs text-[#6B7B93] py-4">
                Nenhum pedido pendente na fila.
              </div>
            )}
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
