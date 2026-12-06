"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";

export default function EditarPerfilPage() {
  const router = useRouter();
  const { state, currentUser, updateVolunteerProfile } = useAppStore();

  const [nome, setNome] = useState(currentUser?.nome ?? "");
  const [cpf, setCpf] = useState(currentUser?.cpf ?? "");
  const [dataNascimento, setDataNascimento] = useState(currentUser?.dataNascimento ?? "");
  const [telefone, setTelefone] = useState(currentUser?.telefone ?? "");
  const [endereco, setEndereco] = useState(currentUser?.endereco ?? "");
  const [frenteId, setFrenteId] = useState(currentUser?.frenteId ?? state.frentes[0]?.id ?? "");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const res = updateVolunteerProfile(currentUser.id, {
      nome,
      cpf,
      dataNascimento,
      telefone,
      endereco,
      frenteId,
    });
    if (res.ok) setSaved(true);
  };

  return (
    <MobileShell variant="back" backHref="/perfil" backTitle="Editar perfil">
      <AccessGuard screenId="T20">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Editar perfil</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="ed-nome" className="bb-label">
                Nome completo
              </label>
              <input
                id="ed-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ed-nasc" className="bb-label">
                  Data de nascimento
                </label>
                <input
                  id="ed-nasc"
                  type="date"
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="bb-input"
                />
              </div>
              <div>
                <label htmlFor="ed-cpf" className="bb-label">
                  CPF
                </label>
                <input
                  id="ed-cpf"
                  required
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  className="bb-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ed-tel" className="bb-label">
                Telefone
              </label>
              <input
                id="ed-tel"
                required
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ed-end" className="bb-label">
                Endereço
              </label>
              <input
                id="ed-end"
                required
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ed-frente" className="bb-label">
                Frente
              </label>
              <select
                id="ed-frente"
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

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar alterações
            </button>
          </form>
        </div>

        <SuccessPopup
          open={saved}
          title="Perfil salvo!"
          message="Os dados da sua conta foram atualizados."
          primaryLabel="Voltar ao perfil"
          onPrimary={() => router.push("/perfil")}
        />
      </AccessGuard>
    </MobileShell>
  );
}
