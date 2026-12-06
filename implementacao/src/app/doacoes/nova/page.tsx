"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { todayIso } from "@/lib/format";
import { CATEGORIAS_DOACAO, STATUS_DOACAO } from "@/data/options";
import type { CategoriaDoacao, StatusDoacaoItem } from "@/types/domain";

type ProdCat = Exclude<CategoriaDoacao, "Dinheiro">;

export default function NovaDoacaoPage() {
  const router = useRouter();
  const { state, currentUser, registerDonation } = useAppStore();
  const frenteIdDefault = currentUser?.frenteId ?? state.frentes[0]?.id ?? "frente-laranjeiras";

  const [step, setStep] = useState<1 | 2>(1);
  const [frenteId, setFrenteId] = useState(frenteIdDefault);
  const [data, setData] = useState(todayIso());

  const [tipo, setTipo] = useState<"produtos" | "dinheiro">("produtos");
  const [valor, setValor] = useState("150");
  const [observacao, setObservacao] = useState("");

  const estoqueFrente = state.estoque.filter((p) => p.frenteId === frenteId);
  const [modoItem, setModoItem] = useState<"existente" | "novo">("existente");
  const [selectedProdId, setSelectedProdId] = useState(estoqueFrente[0]?.id ?? "");
  const [qtdExistente, setQtdExistente] = useState("1");
  const [statusExistente, setStatusExistente] = useState<StatusDoacaoItem>("Em estoque");

  const [novoNome, setNovoNome] = useState("");
  const [novaCat, setNovaCat] = useState<ProdCat>("Alimento");
  const [novaUnid, setNovaUnid] = useState("unid.");
  const [novaQtd, setNovaQtd] = useState("1");
  const [novoStatus, setNovoStatus] = useState<StatusDoacaoItem>("Em estoque");

  const [itensBatch, setItensBatch] = useState<
    { produtoId: string; label: string; quantidade: number; status: StatusDoacaoItem }[]
  >([]);
  const [showAddMorePopup, setShowAddMorePopup] = useState(false);
  const [showDonePopup, setShowDonePopup] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [erro, setErro] = useState("");

  const handleSaveItemOrMoney = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    if (tipo === "dinheiro") {
      const res = registerDonation({
        frenteId,
        data,
        tipo: "dinheiro",
        valor: Number(valor),
        observacao,
      });
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      setDoneMsg(res.message);
      setShowDonePopup(true);
      return;
    }

    if (modoItem === "novo") {
      const res = registerDonation({
        frenteId,
        data,
        tipo: "produtos",
        itens: itensBatch.map((b) => ({
          produtoId: b.produtoId,
          quantidade: b.quantidade,
          status: b.status,
        })),
        novoProduto: {
          descricao: novoNome,
          categoria: novaCat,
          unidade: novaUnid,
          quantidade: Number(novaQtd),
          status: novoStatus,
        },
        observacao,
      });
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      setDoneMsg(res.message);
      setShowDonePopup(true);
      return;
    }

    const activeProd = selectedProdId || estoqueFrente[0]?.id || "";
    const prod = state.estoque.find((p) => p.id === activeProd);
    const qtd = Number(qtdExistente);
    if (!prod || !qtd || qtd <= 0) {
      setErro("Selecione um item e quantidade válida.");
      return;
    }

    setItensBatch((prev) => [
      ...prev,
      { produtoId: prod.id, label: prod.descricao, quantidade: qtd, status: statusExistente },
    ]);
    setShowAddMorePopup(true);
  };

  const finalizeBatch = () => {
    const res = registerDonation({
      frenteId,
      data,
      tipo: "produtos",
      itens: itensBatch.map((b) => ({
        produtoId: b.produtoId,
        quantidade: b.quantidade,
        status: b.status,
      })),
      observacao,
    });
    setShowAddMorePopup(false);
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    setDoneMsg(res.message);
    setShowDonePopup(true);
  };

  return (
    <MobileShell variant="back" backHref="/doacoes" backTitle="Nova doação">
      <AccessGuard screenId="T15">
        <div className="space-y-4">
          <div className="rounded-xl bg-[#F1F6FF] border border-[#C9DDFD] p-3 flex items-start gap-2 text-[11px] text-[#091747]">
            <ShieldCheck className="h-4 w-4 text-[#1E6DF6] shrink-0 mt-0.5" />
            <span>
              <strong>Sem identificação de doador:</strong> os dados pessoais do doador não são
              registrados.
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7B93]">
            <span className={step === 1 ? "text-[#1E6DF6]" : ""}>1. Frente e data</span>
            <span className={step === 2 ? "text-[#1E6DF6]" : ""}>2. Informações do item</span>
          </div>

          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
              className="space-y-3"
            >
              <h1 className="text-xl font-bold text-[#1c2434]">Cadastro de doação</h1>

              <div>
                <label htmlFor="doa-frente" className="bb-label">
                  Frente *
                </label>
                <select
                  id="doa-frente"
                  value={frenteId}
                  onChange={(e) => setFrenteId(e.target.value)}
                  className="bb-input"
                >
                  {state.frentes.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doa-data" className="bb-label">
                  Data da doação *
                </label>
                <input
                  id="doa-data"
                  type="date"
                  required
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  className="bb-input"
                />
              </div>

              <button type="submit" className="bb-btn-primary w-full mt-2">
                Prosseguir
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSaveItemOrMoney} className="space-y-3">
              <h1 className="text-xl font-bold text-[#1c2434]">Informações do item</h1>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTipo("produtos")}
                  className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                    tipo === "produtos"
                      ? "border-[#1E6DF6] bg-[#F1F6FF] text-[#1E6DF6]"
                      : "border-[#DCE5F2] text-[#6B7B93]"
                  }`}
                >
                  Itens / Produtos
                </button>
                <button
                  type="button"
                  onClick={() => setTipo("dinheiro")}
                  className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                    tipo === "dinheiro"
                      ? "border-[#1E6DF6] bg-[#F1F6FF] text-[#1E6DF6]"
                      : "border-[#DCE5F2] text-[#6B7B93]"
                  }`}
                >
                  Dinheiro (R$)
                </button>
              </div>

              {tipo === "dinheiro" ? (
                <div>
                  <label htmlFor="doa-valor" className="bb-label">
                    Valor (R$) *
                  </label>
                  <input
                    id="doa-valor"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="bb-input"
                  />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setModoItem("existente")}
                      className={`rounded-lg py-1.5 font-semibold border cursor-pointer ${
                        modoItem === "existente"
                          ? "border-[#1E6DF6] text-[#1E6DF6] bg-white"
                          : "border-transparent text-[#6B7B93]"
                      }`}
                    >
                      Item cadastrado
                    </button>
                    <button
                      type="button"
                      onClick={() => setModoItem("novo")}
                      className={`rounded-lg py-1.5 font-semibold border cursor-pointer ${
                        modoItem === "novo"
                          ? "border-[#1E6DF6] text-[#1E6DF6] bg-white"
                          : "border-transparent text-[#6B7B93]"
                      }`}
                    >
                      Novo tipo de item
                    </button>
                  </div>

                  {modoItem === "existente" ? (
                    <div className="space-y-2.5">
                      <div>
                        <label htmlFor="doa-prod" className="bb-label">
                          Tipo / Item *
                        </label>
                        <select
                          id="doa-prod"
                          value={selectedProdId || estoqueFrente[0]?.id || ""}
                          onChange={(e) => setSelectedProdId(e.target.value)}
                          className="bb-input text-xs"
                        >
                          {estoqueFrente.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.descricao} ({p.categoria})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="doa-qtd" className="bb-label">
                            Quantidade *
                          </label>
                          <input
                            id="doa-qtd"
                            type="number"
                            min="1"
                            required
                            value={qtdExistente}
                            onChange={(e) => setQtdExistente(e.target.value)}
                            className="bb-input text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="doa-status" className="bb-label">
                            Status *
                          </label>
                          <select
                            id="doa-status"
                            value={statusExistente}
                            onChange={(e) =>
                              setStatusExistente(e.target.value as StatusDoacaoItem)
                            }
                            className="bb-input text-xs"
                          >
                            {STATUS_DOACAO.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        required
                        value={novoNome}
                        onChange={(e) => setNovoNome(e.target.value)}
                        placeholder="Nome do item (ex.: Arroz 5kg)"
                        className="bb-input"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={novaCat}
                          onChange={(e) => setNovaCat(e.target.value as ProdCat)}
                          className="bb-input text-xs"
                        >
                          {CATEGORIAS_DOACAO.filter((c) => c !== "Dinheiro").map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          value={novaUnid}
                          onChange={(e) => setNovaUnid(e.target.value)}
                          placeholder="Unidade (ex.: pct)"
                          className="bb-input text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min="1"
                          required
                          value={novaQtd}
                          onChange={(e) => setNovaQtd(e.target.value)}
                          placeholder="Quantidade"
                          className="bb-input text-xs"
                        />
                        <select
                          value={novoStatus}
                          onChange={(e) => setNovoStatus(e.target.value as StatusDoacaoItem)}
                          className="bb-input text-xs"
                        >
                          {STATUS_DOACAO.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {itensBatch.length > 0 && (
                    <div className="rounded-xl bg-[#F4F8FF] p-2.5 text-xs space-y-1">
                      <p className="font-bold text-[#1E6DF6]">Itens adicionados:</p>
                      {itensBatch.map((b, idx) => (
                        <p key={idx} className="text-[#3a4a63]">
                          • {b.quantidade}x {b.label} ({b.status})
                        </p>
                      ))}
                    </div>
                  )}
                </>
              )}

              <div>
                <label htmlFor="doa-obs" className="bb-label">
                  Observação (sem dados do doador)
                </label>
                <input
                  id="doa-obs"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>

              {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setStep(1)} className="bb-btn-outline">
                  Voltar
                </button>
                <button type="submit" className="bb-btn-primary">
                  Salvar
                </button>
              </div>
            </form>
          )}
        </div>

        <SuccessPopup
          open={showAddMorePopup}
          title="Item adicionado"
          message="Deseja incluir outro item nesta doação ou concluir e atualizar o estoque?"
          primaryLabel="Concluir doação"
          onPrimary={finalizeBatch}
          secondaryLabel="Adicionar outro item"
          onSecondary={() => setShowAddMorePopup(false)}
        />

        <SuccessPopup
          open={showDonePopup}
          title="Doação salva!"
          message={doneMsg}
          primaryLabel="Ver doações e estoque"
          onPrimary={() => router.push("/doacoes")}
        />
      </AccessGuard>
    </MobileShell>
  );
}
