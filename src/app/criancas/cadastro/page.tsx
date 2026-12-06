"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { AccessGuard } from "@/components/AccessGuard";
import { SuccessPopup } from "@/components/SuccessPopup";
import { useAppStore } from "@/store/app-store";
import { calculateAge } from "@/lib/format";
import { ESCOLARIDADES, ESTADOS_BR, PARENTESCOS, TAMANHOS_ROUPA } from "@/data/options";
import type { ParentescoTipo, VinculoFamiliar } from "@/types/domain";

interface NewFamDraft {
  nome: string;
  dataNascimento: string;
  genero: "Feminino" | "Masculino";
  telefone: string;
  email: string;
  profissao: string;
  escolaridade: string;
  tipoRelacao: ParentescoTipo;
  responsavelLegal: boolean;
}

const emptyFamDraft = (isFirst: boolean): NewFamDraft => ({
  nome: "",
  dataNascimento: "1990-01-01",
  genero: "Feminino",
  telefone: "",
  email: "",
  profissao: "",
  escolaridade: "Ensino Médio Completo",
  tipoRelacao: isFirst ? "Mãe" : "Pai",
  responsavelLegal: isFirst,
});

function CadastroCriancaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const visitanteId = searchParams.get("visitanteId") ?? "";

  const { state, currentUser, registerChildAndFamily, returnIncompleteForm } = useAppStore();
  const visitante = state.visitantes.find((v) => v.id === visitanteId);
  const defaultFrenteId = currentUser?.frenteId ?? state.frentes[0]?.id ?? "frente-laranjeiras";

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Etapa 1: Dados pessoais (cadastro_crianca1)
  const [nome, setNome] = useState(visitante?.nome ?? "");
  const [dataNascimento, setDataNascimento] = useState("2018-04-10");
  const [sexo, setSexo] = useState<"Feminino" | "Masculino">("Feminino");
  const [endereco, setEndereco] = useState("");
  const [frenteId, setFrenteId] = useState(defaultFrenteId);
  const [escolaridade, setEscolaridade] = useState("3° Ano do Ensino Fundamental");
  const [escola, setEscola] = useState("");
  const [naturalidade, setNaturalidade] = useState("Espírito Santo - ES");
  const [tamanhoBlusaVestido, setTamanhoBlusaVestido] = useState("8 anos");
  const [tamanhoCalcaSaia, setTamanhoCalcaSaia] = useState("8 anos");
  const [tamanhoCalcado, setTamanhoCalcado] = useState("30");

  // Etapa 2: Informações complementares (cadastro_crianca2)
  const [temRestricao, setTemRestricao] = useState(false);
  const [restricaoAlimentar, setRestricaoAlimentar] = useState("");
  const [temDeficiencia, setTemDeficiencia] = useState(false);
  const [deficiencia, setDeficiencia] = useState("");
  const [temPrograma, setTemPrograma] = useState(false);
  const [programaGovernamental, setProgramaGovernamental] = useState("");
  const [autorizacaoImagem, setAutorizacaoImagem] = useState(true);

  // Etapa 3: Membro familiar (cadastro_membrofamiliar)
  const [newFamiliares, setNewFamiliares] = useState<NewFamDraft[]>([emptyFamDraft(true)]);
  const [existingLinks, setExistingLinks] = useState<VinculoFamiliar[]>([]);
  const [selectedFamId, setSelectedFamId] = useState(state.familiares[0]?.id ?? "");
  const [selectedRel, setSelectedRel] = useState<ParentescoTipo>("Mãe");

  const [obsIncompleta, setObsIncompleta] = useState("");
  const [erro, setErro] = useState("");
  const [showAddAnotherPopup, setShowAddAnotherPopup] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const idadeCalculada = useMemo(() => calculateAge(dataNascimento), [dataNascimento]);

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!nome.trim() || !dataNascimento || idadeCalculada < 0 || !endereco.trim() || !escola.trim()) {
      setErro("Preencha todos os campos obrigatórios da criança com uma data válida.");
      return;
    }
    setStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setStep(3);
  };

  const linkExistingFamiliar = () => {
    if (!selectedFamId) return;
    if (existingLinks.some((l) => l.familiarId === selectedFamId)) return;
    const hasResp =
      existingLinks.some((l) => l.responsavelLegal) ||
      newFamiliares.some((f) => f.responsavelLegal && f.nome.trim());
    setExistingLinks((prev) => [
      ...prev,
      {
        familiarId: selectedFamId,
        tipoRelacao: selectedRel,
        responsavelLegal: !hasResp,
      },
    ]);
  };

  const finalizeSubmit = () => {
    setErro("");
    const validNew = newFamiliares.filter((f) => f.nome.trim() && f.telefone.trim());
    const res = registerChildAndFamily({
      visitanteId: visitante?.id,
      nome,
      dataNascimento,
      sexo,
      endereco,
      naturalidade,
      escola,
      escolaridade,
      tamanhoBlusaVestido,
      tamanhoCalcaSaia,
      tamanhoCalcado,
      restricaoAlimentar: temRestricao ? restricaoAlimentar || "Sim" : "Nenhuma",
      deficiencia: temDeficiencia ? deficiencia || "Sim" : "Nenhuma",
      programaGovernamental: temPrograma ? programaGovernamental || "Sim" : "Nenhum",
      autorizacaoImagem,
      frenteId,
      existingFamiliarLinks: existingLinks,
      newFamiliares: validNew,
    });
    if (!res.ok) {
      setErro(res.message);
      return;
    }
    setShowAddAnotherPopup(false);
    setShowSuccessPopup(true);
  };

  return (
    <div className="space-y-4">
      {/* Devolução de ficha incompleta caso tenha vindo de visitante */}
      {visitante && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 space-y-2">
          <p className="text-xs font-bold text-[#091747]">
            Conferindo ficha devolvida de: {visitante.nome}
          </p>
          <div className="flex gap-2">
            <input
              value={obsIncompleta}
              onChange={(e) => setObsIncompleta(e.target.value)}
              placeholder="Motivo se ficha incompleta..."
              className="bb-input min-h-9 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                returnIncompleteForm(visitante.id, obsIncompleta);
                router.push("/criancas");
              }}
              className="rounded-full bg-[#FFB505] px-3 py-1.5 text-[11px] font-bold text-white shrink-0 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Devolver
            </button>
          </div>
        </div>
      )}

      {/* Indicador simples das etapas do Bubble */}
      <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7B93]">
        <span className={step === 1 ? "text-[#1E6DF6]" : ""}>1. Dados pessoais</span>
        <span className={step === 2 ? "text-[#1E6DF6]" : ""}>2. Complementares</span>
        <span className={step === 3 ? "text-[#1E6DF6]" : ""}>3. Membro familiar</span>
      </div>

      {step === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-3">
          <h1 className="text-xl font-bold text-[#1c2434]">Dados pessoais</h1>

          <div>
            <label htmlFor="cri-nome" className="bb-label">
              Nome completo *
            </label>
            <input
              id="cri-nome"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Alice Martins"
              className="bb-input"
            />
          </div>

          <div>
            <label htmlFor="cri-nasc" className="bb-label">
              Data de nascimento *{" "}
              <span className="text-[#1E6DF6] font-bold">
                ({idadeCalculada >= 0 ? `${idadeCalculada} anos` : "—"})
              </span>
            </label>
            <input
              id="cri-nasc"
              type="date"
              required
              value={dataNascimento}
              onChange={(e) => setDataNascimento(e.target.value)}
              className="bb-input"
            />
          </div>

          <div>
            <span className="bb-label">Sexo *</span>
            <div className="grid grid-cols-2 gap-2">
              {(["Feminino", "Masculino"] as const).map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    sexo === opt
                      ? "border-[#1E6DF6] bg-[#F1F6FF] text-[#1E6DF6]"
                      : "border-[#DCE5F2] text-[#3a4a63]"
                  }`}
                >
                  <input
                    type="radio"
                    name="sexo"
                    checked={sexo === opt}
                    onChange={() => setSexo(opt)}
                    className="accent-[#1E6DF6]"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="cri-end" className="bb-label">
              Endereço residencial *
            </label>
            <input
              id="cri-end"
              required
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Rua, número, bairro, cidade - ES"
              className="bb-input"
            />
          </div>

          <div>
            <label htmlFor="cri-frente" className="bb-label">
              Frente *
            </label>
            <select
              id="cri-frente"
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
            <label htmlFor="cri-esc" className="bb-label">
              Escolaridade / Série *
            </label>
            <select
              id="cri-esc"
              value={escolaridade}
              onChange={(e) => setEscolaridade(e.target.value)}
              className="bb-input"
            >
              {ESCOLARIDADES.map((esc) => (
                <option key={esc} value={esc}>
                  {esc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cri-escola" className="bb-label">
              Nome da escola *
            </label>
            <input
              id="cri-escola"
              required
              value={escola}
              onChange={(e) => setEscola(e.target.value)}
              placeholder="Ex.: EMEF Laranjeiras"
              className="bb-input"
            />
          </div>

          <div>
            <label htmlFor="cri-nat" className="bb-label">
              Naturalidade *
            </label>
            <select
              id="cri-nat"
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
              <label htmlFor="cri-blusa" className="bb-label">
                Blusa/vestido
              </label>
              <select
                id="cri-blusa"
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
              <label htmlFor="cri-calca" className="bb-label">
                Calça/saia
              </label>
              <select
                id="cri-calca"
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
              <label htmlFor="cri-calcado" className="bb-label">
                Calçado
              </label>
              <input
                id="cri-calcado"
                required
                value={tamanhoCalcado}
                onChange={(e) => setTamanhoCalcado(e.target.value)}
                placeholder="30"
                className="bb-input px-2 text-xs"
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
        <form onSubmit={handleStep2Next} className="space-y-4">
          <h1 className="text-xl font-bold text-[#1c2434]">Informações complementares</h1>

          <div className="rounded-xl border border-[#DCE5F2] p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-[#091747]">Possui alguma restrição alimentar?</p>
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={temRestricao}
                  onChange={() => setTemRestricao(true)}
                  className="accent-[#1E6DF6]"
                />
                Sim
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!temRestricao}
                  onChange={() => setTemRestricao(false)}
                  className="accent-[#1E6DF6]"
                />
                Não
              </label>
            </div>
            {temRestricao && (
              <input
                value={restricaoAlimentar}
                onChange={(e) => setRestricaoAlimentar(e.target.value)}
                placeholder="Se sim, qual?"
                className="bb-input"
              />
            )}
          </div>

          <div className="rounded-xl border border-[#DCE5F2] p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-[#091747]">
              Possui alguma deficiência física ou intelectual?
            </p>
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={temDeficiencia}
                  onChange={() => setTemDeficiencia(true)}
                  className="accent-[#1E6DF6]"
                />
                Sim
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!temDeficiencia}
                  onChange={() => setTemDeficiencia(false)}
                  className="accent-[#1E6DF6]"
                />
                Não
              </label>
            </div>
            {temDeficiencia && (
              <input
                value={deficiencia}
                onChange={(e) => setDeficiencia(e.target.value)}
                placeholder="Se sim, qual?"
                className="bb-input"
              />
            )}
          </div>

          <div className="rounded-xl border border-[#DCE5F2] p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-[#091747]">
              A família participa de algum programa do governo?
            </p>
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={temPrograma}
                  onChange={() => setTemPrograma(true)}
                  className="accent-[#1E6DF6]"
                />
                Sim
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!temPrograma}
                  onChange={() => setTemPrograma(false)}
                  className="accent-[#1E6DF6]"
                />
                Não
              </label>
            </div>
            {temPrograma && (
              <input
                value={programaGovernamental}
                onChange={(e) => setProgramaGovernamental(e.target.value)}
                placeholder="Se sim, qual?"
                className="bb-input"
              />
            )}
          </div>

          <div className="rounded-xl border border-[#DCE5F2] p-3.5 space-y-2">
            <p className="text-xs font-bold text-[#091747]">
              Autoriza o uso da imagem em ações e registros institucionais?
            </p>
            <div className="flex gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={autorizacaoImagem}
                  onChange={() => setAutorizacaoImagem(true)}
                  className="accent-[#1E6DF6]"
                />
                Sim
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!autorizacaoImagem}
                  onChange={() => setAutorizacaoImagem(false)}
                  className="accent-[#1E6DF6]"
                />
                Não
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onClick={() => setStep(1)} className="bb-btn-outline">
              Voltar
            </button>
            <button type="submit" className="bb-btn-primary">
              Prosseguir
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-[#1c2434]">Membro familiar</h1>
            <button
              type="button"
              onClick={() => setNewFamiliares((prev) => [...prev, emptyFamDraft(false)])}
              className="text-xs font-bold text-[#1E6DF6] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>

          {/* Vincular familiar já existente */}
          <div className="rounded-xl bg-[#F4F8FF] border border-[#E3EDFD] p-3 space-y-2">
            <p className="text-[11px] font-bold text-[#1E6DF6]">
              Vincular familiar já cadastrado (opcional)
            </p>
            <div className="grid grid-cols-1 gap-2">
              <select
                aria-label="Selecionar familiar existente"
                value={selectedFamId}
                onChange={(e) => setSelectedFamId(e.target.value)}
                className="bb-input min-h-9 py-1.5 text-xs"
              >
                {state.familiares.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome} ({f.telefone})
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <select
                  aria-label="Parentesco do vínculo existente"
                  value={selectedRel}
                  onChange={(e) => setSelectedRel(e.target.value as ParentescoTipo)}
                  className="bb-input min-h-9 py-1.5 text-xs"
                >
                  {PARENTESCOS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={linkExistingFamiliar}
                  className="bb-btn-outline min-h-9 px-3 py-1 text-xs shrink-0"
                >
                  Vincular
                </button>
              </div>
            </div>
            {existingLinks.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {existingLinks.map((l) => {
                  const fam = state.familiares.find((f) => f.id === l.familiarId);
                  return (
                    <span
                      key={l.familiarId}
                      className="rounded-full bg-white border border-[#C9DDFD] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6DF6]"
                    >
                      {fam?.nome} ({l.tipoRelacao})
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {newFamiliares.map((fam, idx) => (
            <div key={idx} className="rounded-2xl border border-[#DCE5F2] p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#091747]">Familiar {idx + 1}</span>
                {newFamiliares.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remover familiar ${idx + 1}`}
                    onClick={() =>
                      setNewFamiliares((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[#EF2F15]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <input
                aria-label={`Nome do familiar ${idx + 1}`}
                value={fam.nome}
                onChange={(e) =>
                  setNewFamiliares((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, nome: e.target.value } : x))
                  )
                }
                placeholder="Nome completo"
                className="bb-input"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  aria-label={`Data de nascimento do familiar ${idx + 1}`}
                  type="date"
                  value={fam.dataNascimento}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, dataNascimento: e.target.value } : x))
                    )
                  }
                  className="bb-input text-xs"
                />
                <select
                  aria-label={`Sexo do familiar ${idx + 1}`}
                  value={fam.genero}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) =>
                        i === idx
                          ? { ...x, genero: e.target.value as "Feminino" | "Masculino" }
                          : x
                      )
                    )
                  }
                  className="bb-input text-xs"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  aria-label={`Telefone do familiar ${idx + 1}`}
                  value={fam.telefone}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, telefone: e.target.value } : x))
                    )
                  }
                  placeholder="Telefone"
                  className="bb-input text-xs"
                />
                <select
                  aria-label={`Grau de parentesco do familiar ${idx + 1}`}
                  value={fam.tipoRelacao}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, tipoRelacao: e.target.value as ParentescoTipo } : x
                      )
                    )
                  }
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
                  aria-label={`Escolaridade do familiar ${idx + 1}`}
                  value={fam.escolaridade}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, escolaridade: e.target.value } : x))
                    )
                  }
                  className="bb-input text-xs"
                >
                  {ESCOLARIDADES.map((esc) => (
                    <option key={esc} value={esc}>
                      {esc}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={`Profissão do familiar ${idx + 1}`}
                  value={fam.profissao}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, profissao: e.target.value } : x))
                    )
                  }
                  placeholder="Profissão"
                  className="bb-input text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#091747] cursor-pointer">
                <input
                  type="checkbox"
                  checked={fam.responsavelLegal}
                  onChange={(e) =>
                    setNewFamiliares((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, responsavelLegal: e.target.checked } : x
                      )
                    )
                  }
                  className="h-4 w-4 accent-[#1E6DF6]"
                />
                É o responsável legal da criança
              </label>
            </div>
          ))}

          {erro && <p className="text-xs font-semibold text-[#EF2F15]">{erro}</p>}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setStep(2)} className="bb-btn-outline">
              Voltar
            </button>
            <button
              type="button"
              onClick={() => setShowAddAnotherPopup(true)}
              className="bb-btn-primary"
            >
              Salvar Criança e Familiares
            </button>
          </div>
        </div>
      )}

      {/* Popup Adicionar outro membro ou Concluir (Bubble flow) */}
      <SuccessPopup
        open={showAddAnotherPopup}
        title="Confirmar cadastro"
        message="Deseja adicionar outro membro familiar ou finalizar o cadastro da criança?"
        primaryLabel="Concluir cadastro"
        onPrimary={finalizeSubmit}
        secondaryLabel="Adicionar outro familiar"
        onSecondary={() => {
          setShowAddAnotherPopup(false);
          setNewFamiliares((prev) => [...prev, emptyFamDraft(false)]);
        }}
      />

      <SuccessPopup
        open={showSuccessPopup}
        title="Cadastro concluído!"
        message={`${nome} e seus vínculos familiares foram cadastrados na frente com sucesso.`}
        primaryLabel="Ir para lista de crianças"
        onPrimary={() => router.push("/criancas")}
      />
    </div>
  );
}

export default function CadastroCriancaPage() {
  return (
    <MobileShell variant="back" backHref="/criancas" backTitle="Cadastro de Criança">
      <AccessGuard screenId="T08">
        <Suspense fallback={<p className="text-xs text-[#6B7B93] py-6">Carregando formulário...</p>}>
          <CadastroCriancaContent />
        </Suspense>
      </AccessGuard>
    </MobileShell>
  );
}
