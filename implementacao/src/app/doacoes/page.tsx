"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Banknote, Gift, Package, Plus } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";
import { CATEGORIAS_DOACAO } from "@/data/options";

export default function DoacoesPage() {
  const { state, currentUser, confirmDelivery } = useAppStore();
  const [tab, setTab] = useState<"estoque" | "doacoes" | "fila">("estoque");
  const [searchItem, setSearchItem] = useState("");
  const [catFilter, setCatFilter] = useState("TODAS");

  const visibleFrentes = useMemo(
    () => getVisibleFrenteIds(currentUser, state.frentes),
    [currentUser, state.frentes]
  );

  const estoqueFiltrado = useMemo(() => {
    const q = searchItem.trim().toLowerCase();
    return state.estoque.filter((p) => {
      if (!visibleFrentes.includes(p.frenteId)) return false;
      if (catFilter !== "TODAS" && p.categoria !== catFilter) return false;
      if (q && !p.descricao.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.estoque, visibleFrentes, searchItem, catFilter]);

  const doacoesVisiveis = useMemo(
    () =>
      state.doacoes.filter((d) => {
        if (!visibleFrentes.includes(d.frenteId)) return false;
        if (catFilter === "Dinheiro") return d.tipo === "dinheiro";
        return true;
      }),
    [state.doacoes, visibleFrentes, catFilter]
  );

  const waitFrente = state.listaEspera.filter(
    (w) => visibleFrentes.includes(w.frenteId) && w.status !== "entregue"
  );
  const repassesFrente = state.repasses.filter((r) => visibleFrentes.includes(r.frenteId));

  const saldoCaixa =
    state.doacoes
      .filter((d) => visibleFrentes.includes(d.frenteId) && d.tipo === "dinheiro")
      .reduce((acc, d) => acc + (d.valor ?? 0), 0) -
    state.despesas
      .filter((d) => visibleFrentes.includes(d.frenteId))
      .reduce((acc, d) => acc + d.valor, 0);

  const prodName = (id: string) => state.estoque.find((p) => p.id === id)?.descricao ?? id;
  const childName = (id: string) => state.criancas.find((c) => c.id === id)?.nome ?? id;

  return (
    <MobileShell variant="main">
      <AccessGuard screenId="T14">
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-[#1c2434]">Doações</h1>
              <p className="text-xs text-[#6B7B93]">
                Caixa disponível:{" "}
                <strong className="text-[#1E6DF6]">{formatCurrencyBRL(saldoCaixa)}</strong>
              </p>
            </div>
            <p className="text-xs font-semibold text-[#6B7B93]">
              Total: {tab === "estoque" ? estoqueFiltrado.length : doacoesVisiveis.length}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-full bg-[#F1F6FF] p-1 border border-[#C9DDFD]">
            <button
              type="button"
              onClick={() => setTab("estoque")}
              className={`rounded-full py-1.5 text-[11px] font-bold cursor-pointer ${
                tab === "estoque" ? "bg-[#1E6DF6] text-white" : "text-[#1E6DF6]"
              }`}
            >
              Estoque
            </button>
            <button
              type="button"
              onClick={() => setTab("doacoes")}
              className={`rounded-full py-1.5 text-[11px] font-bold cursor-pointer ${
                tab === "doacoes" ? "bg-[#1E6DF6] text-white" : "text-[#1E6DF6]"
              }`}
            >
              Registros
            </button>
            <button
              type="button"
              onClick={() => setTab("fila")}
              className={`rounded-full py-1.5 text-[11px] font-bold cursor-pointer ${
                tab === "fila" ? "bg-[#1E6DF6] text-white" : "text-[#1E6DF6]"
              }`}
            >
              Repasses ({waitFrente.length})
            </button>
          </div>

          {currentUser?.role !== "COORDENACAO" && (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/doacoes/nova" className="bb-btn-primary min-h-10 py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Nova doação
              </Link>
              <Link href="/doacoes/repasse" className="bb-btn-outline min-h-10 py-2 text-xs">
                Repassar / Fila
              </Link>
            </div>
          )}

          {tab === "estoque" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="search"
                  aria-label="Nome do item"
                  value={searchItem}
                  onChange={(e) => setSearchItem(e.target.value)}
                  placeholder="Nome do item"
                  className="bb-input text-xs"
                />
                <select
                  aria-label="Categoria"
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="bb-input text-xs"
                >
                  <option value="TODAS">Categoria</option>
                  {CATEGORIAS_DOACAO.filter((c) => c !== "Dinheiro").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2.5">
                {estoqueFiltrado.map((p) => (
                  <div key={p.id} className="bb-list-card flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                        <Package className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E6DF6] truncate">{p.descricao}</p>
                        <p className="text-[11px] text-[#6B93D6]">
                          {p.categoria} · Em estoque:{" "}
                          <strong className="text-[#091747]">{p.quantidadeEstoque}</strong> (
                          {p.unidade})
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "doacoes" && (
            <div className="space-y-2.5">
              {doacoesVisiveis.map((d) => (
                <Link key={d.id} href={`/doacoes/${d.id}`} className="block bb-list-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                        {d.tipo === "dinheiro" ? (
                          <Banknote className="h-4 w-4" />
                        ) : (
                          <Gift className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E6DF6] truncate">
                          {d.tipo === "dinheiro"
                            ? formatCurrencyBRL(d.valor ?? 0)
                            : (d.itens ?? [])
                                .map((it) => `${it.quantidade}x ${prodName(it.produtoId)}`)
                                .join(", ")}
                        </p>
                        <p className="text-[11px] text-[#6B93D6]">
                          {formatDateBR(d.data)} · {d.tipo === "dinheiro" ? "Dinheiro" : "Itens"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#1E6DF6]">Ver →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {tab === "fila" && (
            <div className="space-y-3">
              {waitFrente.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#091747]">Fila de espera</p>
                  {waitFrente.map((w) => (
                    <div key={w.id} className="bb-list-card text-xs space-y-1">
                      <p className="font-bold text-[#1E6DF6]">
                        {childName(w.criancaId)} — {w.quantidade}x {prodName(w.produtoId)}
                      </p>
                      <p className="text-[#6B7B93]">{w.necessidadeApoioSocial}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#091747]">Repasses registrados</p>
                {repassesFrente.map((r) => (
                  <div key={r.id} className="bb-list-card space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1E6DF6]">{childName(r.criancaId)}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          r.status === "entregue"
                            ? "bg-emerald-100 text-[#2EA84A]"
                            : "bg-amber-100 text-[#B86300]"
                        }`}
                      >
                        {r.status === "entregue" ? "Entregue" : "Pronto p/ entrega"}
                      </span>
                    </div>
                    <p className="text-[#3a4a63]">
                      {r.itens.map((i) => `${i.quantidade}x ${prodName(i.produtoId)}`).join(", ")}
                    </p>
                    {r.status === "pronto_entrega" && currentUser?.role !== "COORDENACAO" && (
                      <button
                        type="button"
                        onClick={() => confirmDelivery(r.id)}
                        className="bb-btn-primary w-full min-h-9 py-1 text-xs"
                      >
                        Confirmar Entrega e Baixar Estoque
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
