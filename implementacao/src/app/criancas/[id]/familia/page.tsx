"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { formatDateBR } from "@/lib/format";
import { ESCOLARIDADES, PARENTESCOS } from "@/data/options";
import type { ParentescoTipo } from "@/types/domain";

export default function FamiliaCriancaPage() {
  const { id } = useParams<{ id: string }>();
  const {
    state,
    currentUser,
    addFamilyMemberToChild,
    updateFamilyMember,
    removeFamilyMemberFromChild,
  } = useAppStore();

  const crianca = state.criancas.find((c) => c.id === id);
  const [editingFamId, setEditingFamId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [popupMsg, setPopupMsg] = useState("");

  // Form state para adicionar/editar familiar
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("1990-01-01");
  const [genero, setGenero] = useState<"Feminino" | "Masculino">("Feminino");
  const [telefone, setTelefone] = useState("");
  const [profissao, setProfissao] = useState("");
  const [escolaridade, setEscolaridade] = useState<string>("Ensino Médio Completo");
  const [tipoRelacao, setTipoRelacao] = useState<ParentescoTipo>("Mãe");
  const [responsavelLegal, setResponsavelLegal] = useState(false);

  if (!crianca) {
    return (
      <MobileShell variant="back" backHref="/criancas">
        <AccessGuard screenId="T07">
          <p className="text-xs text-[#6B7B93] py-6 text-center">Criança não encontrada.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const canEdit = currentUser?.role !== "COORDENACAO";

  const startEdit = (familiarId: string) => {
    const fam = state.familiares.find((f) => f.id === familiarId);
    const link = crianca.familiares.find((l) => l.familiarId === familiarId);
    if (!fam || !link) return;
    setEditingFamId(familiarId);
    setAdding(false);
    setNome(fam.nome);
    setDataNascimento(fam.dataNascimento);
    setGenero(fam.genero);
    setTelefone(fam.telefone);
    setProfissao(fam.profissao);
    setEscolaridade(fam.escolaridade);
    setTipoRelacao(link.tipoRelacao);
    setResponsavelLegal(link.responsavelLegal);
  };

  const startAdd = () => {
    setAdding(true);
    setEditingFamId(null);
    setNome("");
    setDataNascimento("1990-01-01");
    setGenero("Feminino");
    setTelefone("");
    setProfissao("");
    setEscolaridade("Ensino Médio Completo");
    setTipoRelacao("Tio / Tia");
    setResponsavelLegal(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (adding) {
      const res = addFamilyMemberToChild(crianca.id, {
        nome,
        dataNascimento,
        genero,
        telefone,
        profissao,
        escolaridade,
        tipoRelacao,
        responsavelLegal,
      });
      if (res.ok) {
        setAdding(false);
        setPopupMsg("Membro familiar adicionado com sucesso.");
      }
      return;
    }

    if (editingFamId) {
      const res = updateFamilyMember(
        editingFamId,
        {
          nome,
          dataNascimento,
          genero,
          telefone,
          profissao,
          escolaridade,
        },
        crianca.id,
        { tipoRelacao, responsavelLegal }
      );
      if (res.ok) {
        setEditingFamId(null);
        setPopupMsg("Dados do membro familiar atualizados.");
      }
    }
  };

  return (
    <MobileShell variant="back" backHref={`/criancas/${crianca.id}`} backTitle="Família">
      <AccessGuard screenId="T07">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#1c2434]">Membros familiares</h1>
              <p className="text-xs text-[#6B7B93]">{crianca.nome}</p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={startAdd}
                className="bb-btn-primary min-h-9 px-3.5 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo membro
              </button>
            )}
          </div>

          {(adding || editingFamId) && (
            <form
              onSubmit={handleSave}
              className="rounded-2xl border border-[#C9DDFD] bg-[#F8FAFF] p-4 space-y-3"
            >
              <h2 className="text-sm font-bold text-[#091747]">
                {adding ? "Adicionar membro familiar" : "Editar membro familiar"}
              </h2>

              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome completo"
                className="bb-input"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="bb-input text-xs"
                />
                <select
                  value={genero}
                  onChange={(e) => setGenero(e.target.value as "Feminino" | "Masculino")}
                  className="bb-input text-xs"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="Telefone"
                  className="bb-input text-xs"
                />
                <select
                  value={tipoRelacao}
                  onChange={(e) => setTipoRelacao(e.target.value as ParentescoTipo)}
                  className="bb-input text-xs"
                >
                  {PARENTESCOS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={escolaridade}
                  onChange={(e) => setEscolaridade(e.target.value)}
                  className="bb-input text-xs"
                >
                  {ESCOLARIDADES.map((esc) => (
                    <option key={esc} value={esc}>
                      {esc}
                    </option>
                  ))}
                </select>
                <input
                  value={profissao}
                  onChange={(e) => setProfissao(e.target.value)}
                  placeholder="Profissão"
                  className="bb-input text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
                <input
                  type="checkbox"
                  checked={responsavelLegal}
                  onChange={(e) => setResponsavelLegal(e.target.checked)}
                  className="h-4 w-4 accent-[#1E6DF6]"
                />
                É o responsável legal da criança
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdding(false);
                    setEditingFamId(null);
                  }}
                  className="bb-btn-outline text-xs min-h-9"
                >
                  Cancelar
                </button>
                <button type="submit" className="bb-btn-primary text-xs min-h-9">
                  Salvar
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {crianca.familiares.map((link) => {
              const fam = state.familiares.find((f) => f.id === link.familiarId);
              if (!fam) return null;
              return (
                <div key={link.familiarId} className="bb-list-card space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                        <UserRound className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#1E6DF6]">{fam.nome}</p>
                        <p className="text-[11px] text-[#6B93D6]">
                          {link.tipoRelacao}
                          {link.responsavelLegal ? " · Responsável legal" : ""}
                        </p>
                      </div>
                    </div>

                    {canEdit && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(fam.id)}
                          aria-label={`Editar ${fam.nome}`}
                          className="p-1.5 text-[#1E6DF6] hover:bg-white rounded-lg cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {crianca.familiares.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeFamilyMemberFromChild(crianca.id, fam.id)}
                            aria-label={`Remover ${fam.nome}`}
                            className="p-1.5 text-[#EF2F15] hover:bg-white rounded-lg cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#3a4a63] pl-10">
                    <span>Nasc.: {formatDateBR(fam.dataNascimento)}</span>
                    <span>Gênero: {fam.genero}</span>
                    <span>Tel.: {fam.telefone}</span>
                    <span>Profissão: {fam.profissao}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <SuccessPopup
          open={Boolean(popupMsg)}
          title="Atualizado!"
          message={popupMsg}
          primaryLabel="Fechar"
          onPrimary={() => setPopupMsg("")}
        />
      </AccessGuard>
    </MobileShell>
  );
}
