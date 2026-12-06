"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { todayIso } from "@/lib/format";
import { DIAS_SEMANA, HORARIOS_30MIN } from "@/data/options";
import { createDefaultWeeklyAvailability } from "@/data/seed";
import type { DiaKey, DisponibilidadeSemanal } from "@/types/domain";

export default function CadastroVoluntarioPage() {
  const router = useRouter();
  const { state, submitVolunteerApplication } = useAppStore();

  const [step, setStep] = useState<1 | 2>(1);

  // Etapa 1: Dados pessoais (cadastro_voluntario1)
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("1999-04-10");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [sexo, setSexo] = useState<"Feminino" | "Masculino" | "Outro">("Feminino");
  const [email, setEmail] = useState("");
  const [senhaDemo, setSenhaDemo] = useState("123456");
  const [confirmarSenha, setConfirmarSenha] = useState("123456");

  // Etapa 2: Interesses, Disponibilidade semanal + Certidão (cadastro_voluntario2)
  const [frenteId, setFrenteId] = useState(state.frentes[0]?.id ?? "frente-laranjeiras");
  const [semanal, setSemanal] = useState<DisponibilidadeSemanal>(() =>
    createDefaultWeeklyAvailability()
  );
  const [certidaoArquivoNome, setCertidaoArquivoNome] = useState("");
  const [certidaoDataEmissao, setCertidaoDataEmissao] = useState(todayIso());

  const [erro, setErro] = useState("");
  const [done, setDone] = useState(false);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (senhaDemo !== confirmarSenha) {
      setErro("As senhas informadas não conferem.");
      return;
    }
    setStep(2);
  };

  const toggleDayUnavailable = (day: DiaKey) => {
    setSemanal((prev) => ({
      ...prev,
      [day]: { ...prev[day], indisponivel: !prev[day].indisponivel },
    }));
  };

  const setTime = (day: DiaKey, field: "inicio" | "fim", val: string) => {
    setSemanal((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: val },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const res = submitVolunteerApplication({
      nome,
      cpf,
      dataNascimento,
      endereco,
      sexo,
      email,
      telefone,
      senhaDemo,
      frenteId,
      disponibilidade: [],
      disponibilidadeSemanal: semanal,
      certidaoArquivoNome,
      certidaoDataEmissao,
    });
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    setDone(true);
  };

  return (
    <MobileShell variant="back" backHref="/login" backTitle="Solicitação de Voluntariado" hideBottomNav>
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7B93]">
          <span className={step === 1 ? "text-[#1E6DF6]" : ""}>1. Dados pessoais</span>
          <span className={step === 2 ? "text-[#1E6DF6]" : ""}>2. Interesses e Certidão</span>
        </div>

        {step === 1 && (
          <form onSubmit={handleStep1} className="space-y-3">
            <h1 className="text-xl font-bold text-[#1c2434]">Dados pessoais</h1>

            <div>
              <label htmlFor="vol-nome" className="bb-label">
                Nome completo *
              </label>
              <input
                id="vol-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome completo"
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="vol-nasc" className="bb-label">
                  Data de nascimento *
                </label>
                <input
                  id="vol-nasc"
                  type="date"
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="vol-sexo" className="bb-label">
                  Sexo *
                </label>
                <select
                  id="vol-sexo"
                  value={sexo}
                  onChange={(e) =>
                    setSexo(e.target.value as "Feminino" | "Masculino" | "Outro")
                  }
                  className="bb-input text-xs"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="vol-cpf" className="bb-label">
                  CPF *
                </label>
                <input
                  id="vol-cpf"
                  required
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="123.456.789-10"
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="vol-tel" className="bb-label">
                  Telefone *
                </label>
                <input
                  id="vol-tel"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(27) 99999-9999"
                  className="bb-input text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vol-end" className="bb-label">
                Endereço completo *
              </label>
              <input
                id="vol-end"
                required
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Rua, nº, Bairro, Cidade - ES"
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="vol-email" className="bb-label">
                E-mail para acesso e avisos *
              </label>
              <input
                id="vol-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="vol-pw" className="bb-label">
                  Senha *
                </label>
                <input
                  id="vol-pw"
                  type="password"
                  required
                  value={senhaDemo}
                  onChange={(e) => setSenhaDemo(e.target.value)}
                  className="bb-input"
                />
              </div>
              <div>
                <label htmlFor="vol-pw2" className="bb-label">
                  Confirmar senha *
                </label>
                <input
                  id="vol-pw2"
                  type="password"
                  required
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  className="bb-input"
                />
              </div>
            </div>

            {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Prosseguir
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h1 className="text-xl font-bold text-[#1c2434]">Interesses e Certidão</h1>

            <div>
              <label htmlFor="vol-frente" className="bb-label">
                Frente para atuação *
              </label>
              <select
                id="vol-frente"
                value={frenteId}
                onChange={(e) => setFrenteId(e.target.value)}
                className="bb-input"
              >
                {state.frentes.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome} ({f.cidade})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <p className="bb-label mb-0">Disponibilidade semanal</p>
              {DIAS_SEMANA.map(({ key, label }) => {
                const cfg = semanal[key];
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-[#DCE5F2] bg-[#F8FAFF] px-3 py-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#091747]">{label}</span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7B93] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cfg.indisponivel}
                          onChange={() => toggleDayUnavailable(key)}
                          className="accent-[#1E6DF6]"
                        />
                        Indisponível
                      </label>
                    </div>
                    {!cfg.indisponivel && (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          aria-label={`${label} início`}
                          value={cfg.inicio}
                          onChange={(e) => setTime(key, "inicio", e.target.value)}
                          className="bb-input min-h-8 py-1 text-xs"
                        >
                          {HORARIOS_30MIN.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`${label} fim`}
                          value={cfg.fim}
                          onChange={(e) => setTime(key, "fim", e.target.value)}
                          className="bb-input min-h-8 py-1 text-xs"
                        >
                          {HORARIOS_30MIN.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Certidão Negativa Criminal (obrigatória para aprovação) */}
            <div className="rounded-2xl border border-[#C9DDFD] bg-[#F4F8FF] p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-[#091747]">
                Certidão Negativa Criminal (PDF ou imagem) *
              </p>
              <div className="flex gap-2">
                <input
                  id="vol-cert-file"
                  value={certidaoArquivoNome}
                  onChange={(e) => setCertidaoArquivoNome(e.target.value)}
                  placeholder="Nome do arquivo..."
                  className="bb-input min-h-9 py-1.5 text-xs"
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
                      if (f) setCertidaoArquivoNome(f.name);
                    }}
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => setCertidaoArquivoNome("certidao_criminal_tjes_demo.pdf")}
                className="text-[11px] font-bold text-[#1E6DF6] underline cursor-pointer"
              >
                Usar arquivo de demonstração
              </button>

              <div>
                <label htmlFor="vol-cert-emissao" className="bb-label">
                  Data de emissão *
                </label>
                <input
                  id="vol-cert-emissao"
                  type="date"
                  required
                  value={certidaoDataEmissao}
                  onChange={(e) => setCertidaoDataEmissao(e.target.value)}
                  className="bb-input min-h-9 py-1.5 text-xs"
                />
              </div>
            </div>

            {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setStep(1)} className="bb-btn-outline">
                Voltar
              </button>
              <button type="submit" className="bb-btn-primary">
                Concluir solicitação
              </button>
            </div>
          </form>
        )}
      </div>

      <SuccessPopup
        open={done}
        title="Solicitação enviada!"
        message="Sua inscrição e certidão negativa criminal foram recebidas e aguardam validação do líder da frente."
        primaryLabel="Acompanhar status"
        onPrimary={() => router.push("/voluntarios/certidao")}
      />
    </MobileShell>
  );
}
