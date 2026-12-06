"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";

export default function AlterarSenhaPage() {
  const router = useRouter();
  const { currentUser, changePassword } = useAppStore();
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!currentUser) return;
    if (novaSenha !== confirmar) {
      setErro("A confirmação da nova senha não confere.");
      return;
    }
    const res = changePassword(currentUser.id, senhaAtual, novaSenha);
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    setDone(true);
  };

  return (
    <MobileShell variant="back" backHref="/perfil" backTitle="Alterar senha">
      <AccessGuard screenId="T20">
        <div className="space-y-5">
          <h1 className="text-xl font-bold text-[#1c2434]">Alterar senha</h1>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="pw-atual" className="bb-label">
                Senha atual
              </label>
              <input
                id="pw-atual"
                type="password"
                required
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="pw-nova" className="bb-label">
                Nova senha
              </label>
              <input
                id="pw-nova"
                type="password"
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="pw-conf" className="bb-label">
                Confirmar nova senha
              </label>
              <input
                id="pw-conf"
                type="password"
                required
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                className="bb-input"
              />
            </div>

            {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar
            </button>
          </form>
        </div>

        <SuccessPopup
          open={done}
          title="Senha atualizada!"
          message="Sua nova senha foi salva com sucesso."
          primaryLabel="Voltar ao perfil"
          onPrimary={() => router.push("/perfil")}
        />
      </AccessGuard>
    </MobileShell>
  );
}
