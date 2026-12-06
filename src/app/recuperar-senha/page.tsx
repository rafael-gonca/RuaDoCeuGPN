"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const { requestPasswordRecovery } = useAppStore();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [popupMsg, setPopupMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const res = requestPasswordRecovery(email);
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    setPopupMsg(res.message);
  };

  return (
    <MobileShell variant="back" backHref="/login" hideBottomNav>
      <div className="space-y-5 pt-2">
        <div>
          <h1 className="text-xl font-bold text-[#1c2434]">Recuperação de senha</h1>
          <p className="mt-1.5 text-xs text-[#6B7B93] leading-relaxed">
            Informe o e-mail utilizado no seu cadastro para receber as instruções de redefinição de
            acesso.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="rec-email" className="bb-label">
              E-mail
            </label>
            <input
              id="rec-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="bb-input"
            />
          </div>

          {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

          <button type="submit" className="bb-btn-primary w-full">
            Enviar
          </button>
        </form>
      </div>

      <SuccessPopup
        open={Boolean(popupMsg)}
        title="Solicitação enviada"
        message={popupMsg}
        primaryLabel="Voltar para o login"
        onPrimary={() => {
          setPopupMsg("");
          router.push("/login");
        }}
      />
    </MobileShell>
  );
}
