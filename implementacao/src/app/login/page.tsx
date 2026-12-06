"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { roleLabel } from "@/lib/permissions";

export default function LoginPage() {
  const router = useRouter();
  const { state, login, switchPersona } = useAppStore();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [showDemos, setShowDemos] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const res = login(email, senha);
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    const target = state.voluntarios.find(
      (v) => v.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (
      target &&
      (target.certidao.status === "vencida" ||
        !target.acessoAtivo ||
        target.role === "CANDIDATO" ||
        target.statusSolicitacao !== "aprovada")
    ) {
      router.push("/voluntarios/certidao");
    } else {
      router.push("/");
    }
  };

  const quickUsers = [
    { id: "vol-deyse", tag: "Frente Laranjeiras" },
    { id: "vol-ana", tag: "Voluntária ativa" },
    { id: "vol-bruno", tag: "Certidão vence em 5 dias" },
    { id: "vol-lucas", tag: "Certidão vencida (bloqueado)" },
    { id: "vol-joao", tag: "Candidato aguardando" },
    { id: "vol-coord", tag: "Todas as frentes" },
  ];

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-7 py-10 bg-white">
      <div className="w-full max-w-[330px] flex flex-col items-center">
        <img
          src="/brand/logo-rua-do-ceu.png"
          alt="Logo Instituto Rua do Céu"
          className="h-28 w-auto object-contain mb-9"
        />

        <form onSubmit={handleSubmit} className="w-full space-y-3">
          <div>
            <input
              id="login-email"
              aria-label="E-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              className="bb-input"
            />
          </div>

          <div>
            <input
              id="login-senha"
              aria-label="Senha"
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Senha"
              className="bb-input"
            />
          </div>

          {erro && (
            <div
              role="alert"
              className="rounded-xl border border-[#EF2F15]/30 bg-red-50 px-3 py-2 text-xs font-semibold text-[#EF2F15] text-center"
            >
              {erro}
            </div>
          )}

          <div className="pt-2">
            <button type="submit" className="bb-btn-primary w-full">
              Entrar
            </button>
          </div>
        </form>

        <Link
          href="/recuperar-senha"
          className="mt-6 text-xs font-medium text-[#1E6DF6] hover:underline"
        >
          Esqueceu a senha?
        </Link>

        <Link href="/voluntarios/cadastro" className="bb-btn-outline w-full mt-5">
          Criar uma conta
        </Link>

        {/* Acesso rápido discreto para demonstração de perfis */}
        <div className="w-full mt-8 border-t border-[#E6EEF9] pt-4">
          <button
            type="button"
            onClick={() => setShowDemos((prev) => !prev)}
            className="w-full flex items-center justify-between text-[11px] font-semibold text-[#6B7B93] hover:text-[#1E6DF6] cursor-pointer"
          >
            <span>Perfis de demonstração (senha: 123456)</span>
            {showDemos ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showDemos && (
            <div className="mt-3 space-y-1.5">
              {quickUsers.map((qu) => {
                const u = state.voluntarios.find((v) => v.id === qu.id);
                if (!u) return null;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchPersona(u.id);
                      if (
                        u.certidao.status === "vencida" ||
                        !u.acessoAtivo ||
                        u.role === "CANDIDATO" ||
                        u.statusSolicitacao !== "aprovada"
                      ) {
                        router.push("/voluntarios/certidao");
                      } else {
                        router.push("/");
                      }
                    }}
                    className="w-full text-left bb-list-card flex items-center justify-between gap-2 py-2.5 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E6DF6] truncate">{u.nome}</p>
                      <p className="text-[11px] text-[#6B7B93] truncate">
                        {roleLabel(u.role)} · {qu.tag}
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-[#1E6DF6] shrink-0">
                      Entrar →
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
