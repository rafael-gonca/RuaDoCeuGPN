"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { ESCOLARIDADES, ESTADOS_BR, TAMANHOS_ROUPA } from "@/data/options";

export default function EditarCriancaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, updateChild } = useAppStore();
  const crianca = state.criancas.find((c) => c.id === id);

  const [nome, setNome] = useState(crianca?.nome ?? "");
  const [dataNascimento, setDataNascimento] = useState(crianca?.dataNascimento ?? "");
  const [sexo, setSexo] = useState<"Feminino" | "Masculino">(crianca?.sexo ?? "Feminino");
  const [endereco, setEndereco] = useState(crianca?.endereco ?? "");
  const [naturalidade, setNaturalidade] = useState(crianca?.naturalidade ?? "Espírito Santo - ES");
  const [escola, setEscola] = useState(crianca?.escola ?? "");
  const [escolaridade, setEscolaridade] = useState(crianca?.escolaridade ?? ESCOLARIDADES[0]);
  const [tamanhoBlusaVestido, setTamanhoBlusaVestido] = useState(
    crianca?.tamanhoBlusaVestido ?? "8 anos"
  );
  const [tamanhoCalcaSaia, setTamanhoCalcaSaia] = useState(crianca?.tamanhoCalcaSaia ?? "8 anos");
  const [tamanhoCalcado, setTamanhoCalcado] = useState(crianca?.tamanhoCalcado ?? "30");
  const [restricaoAlimentar, setRestricaoAlimentar] = useState(
    crianca?.restricaoAlimentar ?? "Nenhuma"
  );
  const [deficiencia, setDeficiencia] = useState(crianca?.deficiencia ?? "Nenhuma");
  const [programaGovernamental, setProgramaGovernamental] = useState(
    crianca?.programaGovernamental ?? "Nenhum"
  );
  const [autorizacaoImagem, setAutorizacaoImagem] = useState(crianca?.autorizacaoImagem ?? true);
  const [ativo, setAtivo] = useState(crianca?.ativo ?? true);
  const [saved, setSaved] = useState(false);

  if (!crianca) {
    return (
      <MobileShell variant="back" backHref="/criancas">
        <AccessGuard screenId="T08">
          <p className="text-xs text-[#6B7B93] py-6 text-center">Criança não encontrada.</p>
        </AccessGuard>
      </MobileShell>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateChild(crianca.id, {
      nome,
      cpf: crianca.cpf,
      dataNascimento,
      sexo,
      endereco,
      naturalidade,
      escola,
      escolaridade,
      tamanhoBlusaVestido,
      tamanhoCalcaSaia,
      tamanhoCalcado,
      restricaoAlimentar,
      deficiencia,
      programaGovernamental,
      autorizacaoImagem,
      ativo,
      frenteId: crianca.frenteId,
    });
    if (res.ok) setSaved(true);
  };

  return (
    <MobileShell variant="back" backHref={`/criancas/${crianca.id}`} backTitle="Editar criança">
      <AccessGuard screenId="T08">
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Editar cadastro</h1>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="ec-nome" className="bb-label">
                Nome completo
              </label>
              <input
                id="ec-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ec-nasc" className="bb-label">
                  Data de nascimento
                </label>
                <input
                  id="ec-nasc"
                  type="date"
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="ec-sexo" className="bb-label">
                  Sexo
                </label>
                <select
                  id="ec-sexo"
                  value={sexo}
                  onChange={(e) => setSexo(e.target.value as "Feminino" | "Masculino")}
                  className="bb-input text-xs"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ec-end" className="bb-label">
                Endereço
              </label>
              <input
                id="ec-end"
                required
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="bb-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ec-escola" className="bb-label">
                  Escola
                </label>
                <input
                  id="ec-escola"
                  required
                  value={escola}
                  onChange={(e) => setEscola(e.target.value)}
                  className="bb-input text-xs"
                />
              </div>
              <div>
                <label htmlFor="ec-esc" className="bb-label">
                  Escolaridade
                </label>
                <select
                  id="ec-esc"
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
              </div>
            </div>

            <div>
              <label htmlFor="ec-nat" className="bb-label">
                Naturalidade
              </label>
              <select
                id="ec-nat"
                value={naturalidade}
                onChange={(e) => setNaturalidade(e.target.value)}
                className="bb-input"
              >
                {ESTADOS_BR.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="ec-blusa" className="bb-label">
                  Blusa/vestido
                </label>
                <select
                  id="ec-blusa"
                  value={tamanhoBlusaVestido}
                  onChange={(e) => setTamanhoBlusaVestido(e.target.value)}
                  className="bb-input px-2 text-xs"
                >
                  {TAMANHOS_ROUPA.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ec-calca" className="bb-label">
                  Calça/saia
                </label>
                <select
                  id="ec-calca"
                  value={tamanhoCalcaSaia}
                  onChange={(e) => setTamanhoCalcaSaia(e.target.value)}
                  className="bb-input px-2 text-xs"
                >
                  {TAMANHOS_ROUPA.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ec-sapato" className="bb-label">
                  Calçado
                </label>
                <input
                  id="ec-sapato"
                  value={tamanhoCalcado}
                  onChange={(e) => setTamanhoCalcado(e.target.value)}
                  className="bb-input px-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ec-rest" className="bb-label">
                Restrição alimentar
              </label>
              <input
                id="ec-rest"
                value={restricaoAlimentar}
                onChange={(e) => setRestricaoAlimentar(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ec-def" className="bb-label">
                Deficiência
              </label>
              <input
                id="ec-def"
                value={deficiencia}
                onChange={(e) => setDeficiencia(e.target.value)}
                className="bb-input"
              />
            </div>

            <div>
              <label htmlFor="ec-prog" className="bb-label">
                Programa governamental
              </label>
              <input
                id="ec-prog"
                value={programaGovernamental}
                onChange={(e) => setProgramaGovernamental(e.target.value)}
                className="bb-input"
              />
            </div>

            <div className="flex flex-col gap-2 pt-1 text-xs font-semibold text-[#091747]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autorizacaoImagem}
                  onChange={(e) => setAutorizacaoImagem(e.target.checked)}
                  className="h-4 w-4 accent-[#1E6DF6]"
                />
                Autoriza uso de imagem
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={(e) => setAtivo(e.target.checked)}
                  className="h-4 w-4 accent-[#1E6DF6]"
                />
                Cadastro ativo na frente
              </label>
            </div>

            <button type="submit" className="bb-btn-primary w-full mt-2">
              Salvar alterações
            </button>
          </form>
        </div>

        <SuccessPopup
          open={saved}
          title="Cadastro atualizado!"
          message="Os dados da criança foram salvos com sucesso."
          primaryLabel="Ver ficha da criança"
          onPrimary={() => router.push(`/criancas/${crianca.id}`)}
        />
      </AccessGuard>
    </MobileShell>
  );
}
