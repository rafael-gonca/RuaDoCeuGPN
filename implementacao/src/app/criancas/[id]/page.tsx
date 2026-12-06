"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, Pencil, Users } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { useAppStore } from "@/store/app-store";
import { calculateAge, formatDateBR } from "@/lib/format";
import { getVisibleFrenteIds } from "@/lib/permissions";

export default function VisualizarCriancaPage() {
  const { id } = useParams<{ id: string }>();
  const { state, currentUser } = useAppStore();
  const visibleFrentes = getVisibleFrenteIds(currentUser, state.frentes);

  const crianca = state.criancas.find((c) => c.id === id);
  const frente = state.frentes.find((f) => f.id === crianca?.frenteId);

  if (!crianca || !visibleFrentes.includes(crianca.frenteId)) {
    return (
      <MobileShell variant="back" backHref="/criancas" backTitle="Criança">
        <AccessGuard screenId="T07">
          <div className="bb-list-card text-center text-xs text-[#6B7B93] py-6">
            Criança não encontrada ou restrita à sua frente.
          </div>
        </AccessGuard>
      </MobileShell>
    );
  }

  const idade = calculateAge(crianca.dataNascimento);

  return (
    <MobileShell variant="back" backHref="/criancas" backTitle="Criança">
      <AccessGuard screenId="T07">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#1c2434]">Informações da criança</h1>
              <p className="text-xs text-[#6B7B93]">
                {frente?.nome} · {crianca.ativo ? "Cadastro ativo" : "Cadastro inativo"}
              </p>
            </div>
            {currentUser?.role !== "COORDENACAO" && (
              <Link
                href={`/criancas/${crianca.id}/editar`}
                className="bb-btn-outline min-h-9 px-3.5 py-1.5 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </Link>
            )}
          </div>

          {/* Card Família — Responsáveis e membros familiares (Bubble) */}
          <Link
            href={`/criancas/${crianca.id}/familia`}
            className="bb-list-card flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1E6DF6]/12 text-[#1E6DF6]">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#1E6DF6]">
                  Família — Responsáveis e membros familiares
                </p>
                <p className="text-[11px] text-[#6B93D6]">
                  {crianca.familiares.length} vínculo(s) registrado(s)
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#1E6DF6]" />
          </Link>

          {/* 14 campos idênticos ao visualizar_crianca */}
          <div className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFF] p-4 space-y-2.5 text-xs">
            <div>
              <p className="text-[#6B7B93]">Nome</p>
              <p className="text-sm font-bold text-[#091747]">{crianca.nome}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Data de nascimento</p>
                <p className="font-semibold text-[#1c2434]">
                  {formatDateBR(crianca.dataNascimento)} ({idade >= 0 ? `${idade} anos` : "—"})
                </p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Gênero</p>
                <p className="font-semibold text-[#1c2434]">{crianca.sexo}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Naturalidade</p>
                <p className="font-semibold text-[#1c2434]">{crianca.naturalidade}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Frente</p>
                <p className="font-semibold text-[#1c2434]">{frente?.nome}</p>
              </div>
            </div>
            <div>
              <p className="text-[#6B7B93]">Endereço</p>
              <p className="font-semibold text-[#1c2434]">{crianca.endereco}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[#6B7B93]">Escola</p>
                <p className="font-semibold text-[#1c2434]">{crianca.escola}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Escolaridade</p>
                <p className="font-semibold text-[#1c2434]">{crianca.escolaridade}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#DCE5F2]">
              <div>
                <p className="text-[#6B7B93]">Blusa/vestido</p>
                <p className="font-bold text-[#1E6DF6]">{crianca.tamanhoBlusaVestido}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Calça/saia</p>
                <p className="font-bold text-[#1E6DF6]">{crianca.tamanhoCalcaSaia}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Sapato</p>
                <p className="font-bold text-[#1E6DF6]">Nº {crianca.tamanhoCalcado}</p>
              </div>
            </div>
            <div className="pt-1 border-t border-[#DCE5F2] space-y-2">
              <div>
                <p className="text-[#6B7B93]">Restrição alimentar</p>
                <p className="font-semibold text-[#1c2434]">{crianca.restricaoAlimentar}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Deficiência</p>
                <p className="font-semibold text-[#1c2434]">{crianca.deficiencia}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Programa governamental</p>
                <p className="font-semibold text-[#1c2434]">{crianca.programaGovernamental}</p>
              </div>
              <div>
                <p className="text-[#6B7B93]">Uso de imagem</p>
                <p className="font-semibold text-[#1c2434]">
                  {crianca.autorizacaoImagem ? "Autorizado" : "Não autorizado"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </AccessGuard>
    </MobileShell>
  );
}
