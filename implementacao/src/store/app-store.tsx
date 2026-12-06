"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createDefaultWeeklyAvailability, createInitialSeed } from "@/data/seed";
import { addDaysIso, calculateAge, nowTimestampBR, todayIso } from "@/lib/format";
import { roleLabel } from "@/lib/permissions";
import type {
  AppState,
  AuditEvent,
  CategoriaDespesa,
  CategoriaDoacao,
  CicloPrestacaoContas,
  Crianca,
  Despesa,
  DisponibilidadeSemanal,
  Doacao,
  Evento,
  EventoTipo,
  ItemDoacaoRegistro,
  ItemListaEspera,
  MembroFamiliar,
  Notificacao,
  RegistroPauta,
  Repasse,
  StatusDoacaoItem,
  UsuarioVoluntario,
  VinculoFamiliar,
} from "@/types/domain";

const STORAGE_KEY = "rua_do_ceu_bubble_v1";

export interface ActionResult {
  ok: boolean;
  message: string;
}

interface NewFamiliarInput {
  nome: string;
  dataNascimento: string;
  genero: "Feminino" | "Masculino";
  cpf?: string;
  telefone: string;
  email?: string;
  profissao: string;
  escolaridade: string;
  tipoRelacao: VinculoFamiliar["tipoRelacao"];
  responsavelLegal: boolean;
}

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  currentUser: UsuarioVoluntario | null;
  toast: { id: number; ok: boolean; message: string } | null;
  clearToast: () => void;
  // Auth & Profile
  login: (email: string, senha: string) => ActionResult;
  switchPersona: (userId: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  requestPasswordRecovery: (email: string) => ActionResult;
  changePassword: (userId: string, senhaAtual: string, novaSenha: string) => ActionResult;
  updateVolunteerProfile: (
    userId: string,
    patch: {
      nome: string;
      cpf: string;
      dataNascimento: string;
      telefone: string;
      endereco: string;
      frenteId: string;
      role?: UsuarioVoluntario["role"];
    }
  ) => ActionResult;
  updateWeeklyAvailability: (userId: string, semanal: DisponibilidadeSemanal) => ActionResult;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  // Voluntários & Certidões
  submitVolunteerApplication: (input: {
    nome: string;
    cpf: string;
    dataNascimento: string;
    endereco: string;
    sexo: "Feminino" | "Masculino" | "Outro";
    email: string;
    telefone: string;
    senhaDemo: string;
    frenteId: string;
    disponibilidade: string[];
    disponibilidadeSemanal?: DisponibilidadeSemanal;
    certidaoArquivoNome: string;
    certidaoDataEmissao: string;
  }) => ActionResult;
  validateCertificate: (voluntarioId: string, valida: boolean, observacao?: string) => ActionResult;
  approveVolunteer: (voluntarioId: string) => ActionResult;
  rejectVolunteer: (voluntarioId: string, motivo: string) => ActionResult;
  simulateP01LeaderTimeout: (voluntarioId: string) => ActionResult;
  submitRenewedCertificate: (voluntarioId: string, arquivoNome: string, dataEmissao: string) => ActionResult;
  simulateP01CertWarning7Days: (voluntarioId: string) => ActionResult;
  simulateP01CertExpired: (voluntarioId: string) => ActionResult;
  // Crianças & Familiares
  deliverPaperFormToVisitor: (visitanteId: string) => ActionResult;
  simulateFamilyReturnsForm: (visitanteId: string) => ActionResult;
  simulateP02FormTimeout: (visitanteId: string) => ActionResult;
  returnIncompleteForm: (visitanteId: string, observacao: string) => ActionResult;
  registerChildAndFamily: (input: {
    visitanteId?: string;
    nome: string;
    cpf?: string;
    dataNascimento: string;
    sexo: "Feminino" | "Masculino";
    endereco: string;
    naturalidade: string;
    escola: string;
    escolaridade: string;
    tamanhoBlusaVestido: string;
    tamanhoCalcaSaia: string;
    tamanhoCalcado: string;
    restricaoAlimentar: string;
    deficiencia: string;
    programaGovernamental: string;
    autorizacaoImagem: boolean;
    frenteId: string;
    existingFamiliarLinks: VinculoFamiliar[];
    newFamiliares: NewFamiliarInput[];
  }) => ActionResult;
  updateChild: (
    criancaId: string,
    patch: Omit<Crianca, "id" | "cadastradoPor" | "cadastradoEm" | "familiares">
  ) => ActionResult;
  toggleChildActive: (criancaId: string) => ActionResult;
  addFamilyMemberToChild: (criancaId: string, member: NewFamiliarInput) => ActionResult;
  updateFamilyMember: (
    familiarId: string,
    patch: Omit<MembroFamiliar, "id">,
    criancaId?: string,
    vinculoPatch?: { tipoRelacao: VinculoFamiliar["tipoRelacao"]; responsavelLegal: boolean }
  ) => ActionResult;
  removeFamilyMemberFromChild: (criancaId: string, familiarId: string) => ActionResult;
  // Eventos, Escala & Pauta
  createEvent: (input: {
    nome: string;
    data: string;
    horario: string;
    local: string;
    tipo: EventoTipo;
    especial?: boolean;
    programacao: string;
    frenteId: string;
  }) => { result: ActionResult; eventoId?: string };
  updateEvent: (
    eventoId: string,
    patch: {
      nome: string;
      data: string;
      horario: string;
      local: string;
      tipo: EventoTipo;
      especial: boolean;
      programacao: string;
    }
  ) => ActionResult;
  cancelEvent: (eventoId: string, motivo: string) => ActionResult;
  assignVolunteers: (eventoId: string, voluntarioIds: string[]) => ActionResult;
  respondToAssignment: (
    eventoId: string,
    voluntarioId: string,
    confirmado: boolean,
    motivoRecusa?: string
  ) => ActionResult;
  simulateP03Deadline2Days: (eventoId: string) => ActionResult;
  markEventProgrammed: (eventoId: string) => ActionResult;
  simulateP03EveReminder: (eventoId: string) => ActionResult;
  saveAttendance: (input: {
    eventoId: string;
    pauta: RegistroPauta[];
    viaPapel: boolean;
    novosVisitantesNomes: string[];
  }) => ActionResult;
  attachEventImage: (eventoId: string, titulo: string, url?: string) => ActionResult;
  closeEvent: (eventoId: string) => ActionResult;
  // Doações & Estoque
  registerDonation: (input: {
    frenteId: string;
    data: string;
    tipo: "dinheiro" | "produtos";
    valor?: number;
    itens?: {
      produtoId: string;
      quantidade: number;
      status: StatusDoacaoItem;
    }[];
    novoProduto?: {
      descricao: string;
      categoria: Exclude<CategoriaDoacao, "Dinheiro">;
      unidade: string;
      quantidade: number;
      status: StatusDoacaoItem;
    };
    observacao?: string;
  }) => ActionResult;
  updateDonationItem: (
    doacaoId: string,
    itemId: string,
    patch: { quantidade: number; status: StatusDoacaoItem }
  ) => ActionResult;
  registerRepasseOrWaitlist: (input: {
    frenteId: string;
    criancaId: string;
    necessidadeIdentificada: string;
    apoioAssistenteSocial: string;
    itens: { produtoId: string; quantidade: number }[];
  }) => ActionResult;
  confirmDelivery: (repasseId: string) => ActionResult;
  // Despesas & Relatórios
  registerExpense: (input: {
    frenteId: string;
    data: string;
    valor: number;
    categoria: CategoriaDespesa;
    descricao: string;
    comprovanteNome?: string;
    semComprovante: boolean;
    eventoId?: string;
  }) => ActionResult;
  updateExpense: (
    despesaId: string,
    patch: {
      data: string;
      valor: number;
      categoria: CategoriaDespesa;
      descricao: string;
      comprovanteNome?: string;
      semComprovante: boolean;
      eventoId?: string;
    }
  ) => ActionResult;
  generateAccountabilityReport: (ano: number, frenteId: string) => ActionResult;
  sendReportToAccountant: (ano: number, frenteId: string) => ActionResult;
  simulateAccountantConfirm: (cicloId: string, obs?: string) => ActionResult;
  simulateAccountantCorrection: (cicloId: string, motivo: string) => ActionResult;
  simulateAccountantTimeout: (cicloId: string) => ActionResult;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function summarizeWeeklyAvailability(semanal: DisponibilidadeSemanal): string[] {
  const map: Record<keyof DisponibilidadeSemanal, string> = {
    seg: "Seg",
    ter: "Ter",
    qua: "Qua",
    qui: "Qui",
    sex: "Sex",
    sab: "Sáb",
    dom: "Dom",
  };
  return (Object.keys(map) as (keyof DisponibilidadeSemanal)[])
    .filter((k) => !semanal[k].indisponivel)
    .map((k) => `${map[k]} ${semanal[k].inicio}–${semanal[k].fim}`);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createInitialSeed());
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<{ id: number; ok: boolean; message: string } | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed && Array.isArray(parsed.voluntarios) && Array.isArray(parsed.criancas)) {
          setState(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.voluntarios.find((v) => v.id === state.currentUserId) ?? null,
    [state.voluntarios, state.currentUserId]
  );

  const notifyToast = (ok: boolean, message: string) => {
    setToast({ id: Date.now(), ok, message });
  };

  const clearToast = () => setToast(null);

  const appendAudit = (
    prev: AppState,
    entry: Omit<AuditEvent, "id" | "timestamp">
  ): AuditEvent[] => [
    { id: makeId("aud"), timestamp: nowTimestampBR(), ...entry },
    ...prev.auditoria,
  ];

  const appendNotif = (
    prev: AppState,
    n: Omit<Notificacao, "id" | "data" | "lida">
  ): Notificacao[] => [
    { id: makeId("not"), data: todayIso(), lida: false, ...n },
    ...prev.notificacoes,
  ];

  // ---------------------------------------------------------------------------
  // AUTH & PERFIL
  // ---------------------------------------------------------------------------
  const login = (email: string, senha: string): ActionResult => {
    const cleanEmail = email.trim().toLowerCase();
    const user = state.voluntarios.find((v) => v.email.toLowerCase() === cleanEmail);
    if (!user || user.senhaDemo !== senha.trim()) {
      const res = { ok: false, message: "E-mail ou senha inválidos." };
      notifyToast(false, res.message);
      return res;
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    if (user.statusSolicitacao === "aprovada" && (!user.acessoAtivo || user.certidao.status === "vencida")) {
      const res = {
        ok: true,
        message: "Certidão criminal vencida: envie uma nova certidão para reativar seu acesso completo.",
      };
      notifyToast(false, res.message);
      return res;
    }
    if (user.role === "CANDIDATO" || user.statusSolicitacao !== "aprovada") {
      const res = {
        ok: true,
        message: "Sua solicitação ainda aguarda aprovação do líder de frente.",
      };
      notifyToast(true, res.message);
      return res;
    }
    const res = { ok: true, message: `Bem-vindo(a), ${user.nome}!` };
    notifyToast(true, res.message);
    return res;
  };

  const switchPersona = (userId: string) => {
    const user = state.voluntarios.find((v) => v.id === userId);
    if (!user) return;
    setState((prev) => ({ ...prev, currentUserId: userId }));
    notifyToast(true, `Perfil alterado para ${user.nome} (${roleLabel(user.role)}).`);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notifyToast(true, "Sessão encerrada.");
  };

  const resetDemoData = () => {
    const fresh = createInitialSeed();
    const preservedUserId = currentUser
      ? fresh.voluntarios.some((v) => v.id === currentUser.id)
        ? currentUser.id
        : "vol-deyse"
      : null;
    setState({ ...fresh, currentUserId: preservedUserId });
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notifyToast(true, "Dados de demonstração restaurados.");
  };

  const requestPasswordRecovery = (email: string): ActionResult => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      const res = { ok: false, message: "Informe um e-mail válido." };
      notifyToast(false, res.message);
      return res;
    }
    const found = state.voluntarios.find((v) => v.email.toLowerCase() === clean);
    const res = {
      ok: true,
      message: found
        ? `Enviamos as instruções de redefinição para ${found.email}.`
        : `Se o e-mail ${clean} estiver cadastrado, enviaremos as instruções de recuperação.`,
    };
    notifyToast(true, res.message);
    return res;
  };

  const changePassword: AppContextValue["changePassword"] = (userId, senhaAtual, novaSenha) => {
    const user = state.voluntarios.find((v) => v.id === userId);
    if (!user) return { ok: false, message: "Usuário não encontrado." };
    if (user.senhaDemo !== senhaAtual) {
      const res = { ok: false, message: "A senha atual informada não confere." };
      notifyToast(false, res.message);
      return res;
    }
    if (novaSenha.trim().length < 4) {
      const res = { ok: false, message: "A nova senha deve ter pelo menos 4 caracteres." };
      notifyToast(false, res.message);
      return res;
    }
    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === userId ? { ...v, senhaDemo: novaSenha.trim() } : v
      ),
    }));
    const res = { ok: true, message: "Senha alterada com sucesso." };
    notifyToast(true, res.message);
    return res;
  };

  const updateVolunteerProfile: AppContextValue["updateVolunteerProfile"] = (userId, patch) => {
    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === userId
          ? {
              ...v,
              nome: patch.nome.trim() || v.nome,
              cpf: patch.cpf.trim() || v.cpf,
              dataNascimento: patch.dataNascimento || v.dataNascimento,
              telefone: patch.telefone.trim() || v.telefone,
              endereco: patch.endereco.trim() || v.endereco,
              frenteId: patch.frenteId || v.frenteId,
              role: patch.role ?? v.role,
            }
          : v
      ),
    }));
    const res = { ok: true, message: "Perfil atualizado com sucesso." };
    notifyToast(true, res.message);
    return res;
  };

  const updateWeeklyAvailability: AppContextValue["updateWeeklyAvailability"] = (userId, semanal) => {
    const tags = summarizeWeeklyAvailability(semanal);
    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === userId
          ? {
              ...v,
              disponibilidadeSemanal: semanal,
              disponibilidade: tags.length ? tags : ["Sob consulta"],
            }
          : v
      ),
    }));
    const res = { ok: true, message: "Disponibilidade semanal atualizada." };
    notifyToast(true, res.message);
    return res;
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notificacoes: prev.notificacoes.map((n) => (n.id === notifId ? { ...n, lida: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notificacoes: prev.notificacoes.map((n) =>
        n.destinatarioId === currentUser.id ? { ...n, lida: true } : n
      ),
    }));
  };

  // ---------------------------------------------------------------------------
  // VOLUNTÁRIOS E CERTIDÕES
  // ---------------------------------------------------------------------------
  const submitVolunteerApplication: AppContextValue["submitVolunteerApplication"] = (input) => {
    if (!input.certidaoArquivoNome.trim()) {
      const res = { ok: false, message: "Anexe a certidão negativa criminal para concluir a solicitação." };
      notifyToast(false, res.message);
      return res;
    }

    const newUserId = makeId("vol");
    const emissao = input.certidaoDataEmissao || todayIso();
    const vencimento = addDaysIso(emissao, 90);
    const semanal = input.disponibilidadeSemanal ?? createDefaultWeeklyAvailability();
    const dispTags =
      input.disponibilidade.length > 0 ? input.disponibilidade : summarizeWeeklyAvailability(semanal);

    const newVolunteer: UsuarioVoluntario = {
      id: newUserId,
      nome: input.nome.trim(),
      cpf: input.cpf.trim(),
      dataNascimento: input.dataNascimento,
      endereco: input.endereco.trim(),
      sexo: input.sexo,
      email: input.email.trim(),
      telefone: input.telefone.trim(),
      senhaDemo: input.senhaDemo || "123456",
      role: "CANDIDATO",
      frenteId: input.frenteId,
      disponibilidade: dispTags.length ? dispTags : ["Sábado 14:00–17:00"],
      disponibilidadeSemanal: semanal,
      statusSolicitacao: "em_espera",
      acessoAtivo: false,
      dataSolicitacao: todayIso(),
      certidao: {
        id: makeId("cert"),
        arquivoNome: input.certidaoArquivoNome.trim(),
        dataEmissao: emissao,
        dataVencimento: vencimento,
        status: "em_validacao",
      },
    };

    const lider = state.voluntarios.find(
      (v) => v.role === "LIDER" && v.frenteId === input.frenteId
    );

    setState((prev) => ({
      ...prev,
      voluntarios: [newVolunteer, ...prev.voluntarios],
      currentUserId: prev.currentUserId ?? newUserId,
      notificacoes: lider
        ? appendNotif(prev, {
            destinatarioId: lider.id,
            titulo: `Nova solicitação de voluntariado: ${newVolunteer.nome}`,
            mensagem: `${newVolunteer.nome} enviou solicitação e certidão (${newVolunteer.certidao.arquivoNome}) para análise.`,
            canal: "ambos",
            linkTela: "/voluntarios/solicitacoes",
          })
        : prev.notificacoes,
      auditoria: appendAudit(prev, {
        ator: newVolunteer.nome,
        frenteId: newVolunteer.frenteId,
        descricao: `Solicitação de voluntariado enviada com certidão ${newVolunteer.certidao.arquivoNome}.`,
      }),
    }));

    const res = {
      ok: true,
      message: "Solicitação e certidão enviadas! Aguarde a validação e aprovação do líder.",
    };
    notifyToast(true, res.message);
    return res;
  };

  const validateCertificate: AppContextValue["validateCertificate"] = (
    voluntarioId,
    valida,
    observacao
  ) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Voluntário não encontrado." };

    const isRenovacao = target.statusSolicitacao === "aprovada";
    const validatorName = currentUser?.nome ?? "Líder de frente";
    const today = todayIso();

    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId
          ? {
              ...v,
              acessoAtivo: isRenovacao ? valida : v.acessoAtivo,
              certidao: {
                ...v.certidao,
                status: valida ? "valida" : "invalida",
                validadoPor: validatorName,
                validadoEm: today,
                observacao: observacao?.trim() || (valida ? "Certidão conferida e válida." : "Certidão recusada."),
              },
            }
          : v
      ),
      notificacoes: appendNotif(prev, {
        destinatarioId: target.id,
        titulo: valida ? "Certidão criminal validada" : "Certidão criminal inválida",
        mensagem: valida
          ? `Sua certidão (${target.certidao.arquivoNome}) foi validada. Validade até ${addDaysIso(target.certidao.dataEmissao, 90)}.`
          : `Sua certidão foi recusada (${observacao || "documento ilegível"}). Envie uma nova certidão.`,
        canal: "ambos",
        linkTela: "/voluntarios/certidao",
      }),
      auditoria: appendAudit(prev, {
        ator: validatorName,
        frenteId: target.frenteId,
        descricao: `Certidão de ${target.nome} marcada como ${valida ? "Válida" : "Inválida"}.`,
      }),
    }));

    const res = {
      ok: true,
      message: valida
        ? `Certidão validada! ${isRenovacao ? "Acesso reativado." : "Pronto para aprovar o candidato."}`
        : "Certidão marcada como inválida e candidato avisado.",
    };
    notifyToast(valida, res.message);
    return res;
  };

  const approveVolunteer: AppContextValue["approveVolunteer"] = (voluntarioId) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Candidato não encontrado." };
    if (target.certidao.status !== "valida") {
      const res = {
        ok: false,
        message: "Valide a certidão negativa criminal antes de aprovar este voluntário.",
      };
      notifyToast(false, res.message);
      return res;
    }

    const approver = currentUser?.nome ?? "Líder de frente";
    const today = todayIso();

    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId
          ? {
              ...v,
              role: "VOLUNTARIO",
              statusSolicitacao: "aprovada",
              acessoAtivo: true,
              dataAprovacao: today,
              aprovadoPor: approver,
            }
          : v
      ),
      notificacoes: appendNotif(prev, {
        destinatarioId: target.id,
        titulo: "Solicitação aprovada! Bem-vindo(a) ao Instituto Rua do Céu",
        mensagem: `${approver} aprovou seu ingresso como voluntário(a).`,
        canal: "ambos",
        linkTela: "/",
      }),
      auditoria: appendAudit(prev, {
        ator: approver,
        frenteId: target.frenteId,
        descricao: `${target.nome} aprovado(a) como voluntário(a).`,
      }),
    }));

    const res = { ok: true, message: `${target.nome} aprovado(a) e notificado(a) com sucesso!` };
    notifyToast(true, res.message);
    return res;
  };

  const rejectVolunteer: AppContextValue["rejectVolunteer"] = (voluntarioId, motivo) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Candidato não encontrado." };
    const actor = currentUser?.nome ?? "Líder de frente";

    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId
          ? {
              ...v,
              statusSolicitacao: "reprovada",
              acessoAtivo: false,
              motivoReprovacao: motivo.trim() || "Não atende aos requisitos no momento.",
            }
          : v
      ),
      notificacoes: appendNotif(prev, {
        destinatarioId: target.id,
        titulo: "Atualização sobre sua solicitação de voluntariado",
        mensagem: `Sua solicitação não foi aprovada nesta etapa. Motivo: ${motivo || "Não especificado"}.`,
        canal: "ambos",
        linkTela: "/voluntarios/certidao",
      }),
      auditoria: appendAudit(prev, {
        ator: actor,
        frenteId: target.frenteId,
        descricao: `Solicitação de ${target.nome} recusada.`,
      }),
    }));

    const res = { ok: true, message: `Solicitação de ${target.nome} recusada e candidato avisado.` };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP01LeaderTimeout: AppContextValue["simulateP01LeaderTimeout"] = (voluntarioId) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Candidato não encontrado." };
    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId ? { ...v, statusSolicitacao: "expirada", acessoAtivo: false } : v
      ),
      notificacoes: appendNotif(prev, {
        destinatarioId: target.id,
        titulo: "Solicitação expirada após 1 mês sem resposta",
        mensagem: "O prazo de análise foi encerrado automaticamente. Você pode enviar uma nova solicitação.",
        canal: "ambos",
        linkTela: "/voluntarios/cadastro",
      }),
    }));
    const res = { ok: true, message: `Solicitação de ${target.nome} encerrada pelo prazo de 1 mês.` };
    notifyToast(true, res.message);
    return res;
  };

  const submitRenewedCertificate: AppContextValue["submitRenewedCertificate"] = (
    voluntarioId,
    arquivoNome,
    dataEmissao
  ) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Voluntário não encontrado." };
    const lider = state.voluntarios.find((v) => v.role === "LIDER" && v.frenteId === target.frenteId);
    const vencimento = addDaysIso(dataEmissao, 90);

    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId
          ? {
              ...v,
              certidao: {
                id: makeId("cert"),
                arquivoNome: arquivoNome.trim() || "certidao_renovada.pdf",
                dataEmissao,
                dataVencimento: vencimento,
                status: "em_validacao",
                observacao: "Certidão renovada enviada para conferência do líder.",
              },
            }
          : v
      ),
      notificacoes: lider
        ? appendNotif(prev, {
            destinatarioId: lider.id,
            titulo: `Certidão renovada enviada por ${target.nome}`,
            mensagem: `Confira e valide o arquivo ${arquivoNome} na tela de certidões.`,
            canal: "aplicativo",
            linkTela: "/voluntarios/certidao",
          })
        : prev.notificacoes,
    }));

    const res = {
      ok: true,
      message: "Certidão renovada enviada! Aguardando conferência do líder da frente.",
    };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP01CertWarning7Days: AppContextValue["simulateP01CertWarning7Days"] = (voluntarioId) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Voluntário não encontrado." };
    const lider = state.voluntarios.find((v) => v.role === "LIDER" && v.frenteId === target.frenteId);

    setState((prev) => {
      let nots = appendNotif(prev, {
        destinatarioId: target.id,
        titulo: "Aviso: sua certidão criminal vence em 5 dias",
        mensagem: "Envie uma nova certidão antes do vencimento para não ter seu acesso bloqueado.",
        canal: "ambos",
        linkTela: "/voluntarios/certidao",
      });
      if (lider) {
        nots = [
          {
            id: makeId("not"),
            destinatarioId: lider.id,
            titulo: `Certidão de ${target.nome} vence em 5 dias`,
            mensagem: "Acompanhe a renovação do voluntário para manter a frente regular.",
            canal: "aplicativo",
            data: todayIso(),
            lida: false,
            linkTela: "/voluntarios/certidao",
          },
          ...nots,
        ];
      }
      return {
        ...prev,
        voluntarios: prev.voluntarios.map((v) =>
          v.id === voluntarioId
            ? {
                ...v,
                certidao: {
                  ...v.certidao,
                  dataVencimento: addDaysIso(todayIso(), 5),
                  status: "valida",
                },
              }
            : v
        ),
        notificacoes: nots,
      };
    });

    const res = { ok: true, message: `Alerta de vencimento próximo enviado para ${target.nome} e líder.` };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP01CertExpired: AppContextValue["simulateP01CertExpired"] = (voluntarioId) => {
    const target = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!target) return { ok: false, message: "Voluntário não encontrado." };
    setState((prev) => ({
      ...prev,
      voluntarios: prev.voluntarios.map((v) =>
        v.id === voluntarioId
          ? {
              ...v,
              acessoAtivo: false,
              certidao: {
                ...v.certidao,
                dataVencimento: addDaysIso(todayIso(), -1),
                status: "vencida",
                observacao: "Certidão vencida após 90 dias.",
              },
            }
          : v
      ),
      notificacoes: appendNotif(prev, {
        destinatarioId: target.id,
        titulo: "Acesso bloqueado: certidão criminal vencida",
        mensagem: "Envie uma nova certidão para reativar seu acesso completo.",
        canal: "ambos",
        linkTela: "/voluntarios/certidao",
      }),
    }));
    const res = { ok: false, message: `Certidão de ${target.nome} vencida e acesso bloqueado.` };
    notifyToast(false, res.message);
    return res;
  };

  // ---------------------------------------------------------------------------
  // CRIANÇAS E FAMILIARES (SEM BLOQUEIO DE IDADE AUTOMÁTICO)
  // ---------------------------------------------------------------------------
  const deliverPaperFormToVisitor: AppContextValue["deliverPaperFormToVisitor"] = (visitanteId) => {
    const vis = state.visitantes.find((v) => v.id === visitanteId);
    if (!vis) return { ok: false, message: "Visitante não encontrado." };
    setState((prev) => ({
      ...prev,
      visitantes: prev.visitantes.map((v) =>
        v.id === visitanteId
          ? {
              ...v,
              statusCadastroP02: "ficha_entregue",
              dataEntregaFicha: todayIso(),
              observacaoFicha: "Ficha em papel entregue à família para preenchimento.",
            }
          : v
      ),
    }));
    const res = { ok: true, message: `Ficha entregue ao responsável por ${vis.nome}.` };
    notifyToast(true, res.message);
    return res;
  };

  const simulateFamilyReturnsForm: AppContextValue["simulateFamilyReturnsForm"] = (visitanteId) => {
    const vis = state.visitantes.find((v) => v.id === visitanteId);
    if (!vis) return { ok: false, message: "Visitante não encontrado." };
    setState((prev) => ({
      ...prev,
      visitantes: prev.visitantes.map((v) =>
        v.id === visitanteId
          ? {
              ...v,
              statusCadastroP02: "ficha_devolvida",
              observacaoFicha: "Ficha preenchida devolvida pela família.",
            }
          : v
      ),
    }));
    const res = { ok: true, message: `Ficha de ${vis.nome} marcada como devolvida! Prossiga para o cadastro.` };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP02FormTimeout: AppContextValue["simulateP02FormTimeout"] = (visitanteId) => {
    const vis = state.visitantes.find((v) => v.id === visitanteId);
    if (!vis) return { ok: false, message: "Visitante não encontrado." };
    setState((prev) => ({
      ...prev,
      visitantes: prev.visitantes.map((v) =>
        v.id === visitanteId
          ? {
              ...v,
              statusCadastroP02: "encerrado_prazo",
              observacaoFicha: "Prazo de 1 mês encerrado sem devolução da ficha.",
            }
          : v
      ),
    }));
    const res = { ok: true, message: `Fluxo de ${vis.nome} encerrado após 1 mês sem devolução.` };
    notifyToast(true, res.message);
    return res;
  };

  const returnIncompleteForm: AppContextValue["returnIncompleteForm"] = (visitanteId, observacao) => {
    const vis = state.visitantes.find((v) => v.id === visitanteId);
    if (!vis) return { ok: false, message: "Visitante não encontrado." };
    setState((prev) => ({
      ...prev,
      visitantes: prev.visitantes.map((v) =>
        v.id === visitanteId
          ? {
              ...v,
              statusCadastroP02: "ficha_incompleta",
              observacaoFicha: observacao.trim() || "Dados obrigatórios ausentes; devolver à família.",
            }
          : v
      ),
    }));
    const res = { ok: true, message: `Ficha de ${vis.nome} devolvida para complementação.` };
    notifyToast(true, res.message);
    return res;
  };

  const registerChildAndFamily: AppContextValue["registerChildAndFamily"] = (input) => {
    const idade = calculateAge(input.dataNascimento);
    if (!input.dataNascimento || Number.isNaN(idade) || idade < 0) {
      const res = { ok: false, message: "Informe uma data de nascimento válida." };
      notifyToast(false, res.message);
      return res;
    }

    const totalFamiliares = input.existingFamiliarLinks.length + input.newFamiliares.length;
    const hasResponsavel =
      input.existingFamiliarLinks.some((f) => f.responsavelLegal) ||
      input.newFamiliares.some((f) => f.responsavelLegal);
    if (totalFamiliares === 0 || !hasResponsavel) {
      const res = {
        ok: false,
        message: "Cadastre ou vincule ao menos 1 familiar e indique quem é o responsável legal.",
      };
      notifyToast(false, res.message);
      return res;
    }

    const createdFamiliares: MembroFamiliar[] = [];
    const createdLinks: VinculoFamiliar[] = [];
    for (const nf of input.newFamiliares) {
      const famId = makeId("fam");
      createdFamiliares.push({
        id: famId,
        nome: nf.nome.trim(),
        dataNascimento: nf.dataNascimento || "1990-01-01",
        genero: nf.genero,
        cpf: nf.cpf?.trim() || undefined,
        telefone: nf.telefone.trim(),
        email: nf.email?.trim() || undefined,
        profissao: nf.profissao.trim() || "Não informado",
        escolaridade: nf.escolaridade.trim() || "Ensino Médio Completo",
      });
      createdLinks.push({
        familiarId: famId,
        tipoRelacao: nf.tipoRelacao,
        responsavelLegal: nf.responsavelLegal,
      });
    }

    const criancaId = makeId("cri");
    const vinculos = [...input.existingFamiliarLinks, ...createdLinks];

    const novaCrianca: Crianca = {
      id: criancaId,
      nome: input.nome.trim(),
      cpf: input.cpf?.trim() || undefined,
      dataNascimento: input.dataNascimento,
      sexo: input.sexo,
      endereco: input.endereco.trim(),
      naturalidade: input.naturalidade.trim() || "Espírito Santo - ES",
      escola: input.escola.trim(),
      escolaridade: input.escolaridade.trim(),
      tamanhoBlusaVestido: input.tamanhoBlusaVestido.trim(),
      tamanhoCalcaSaia: input.tamanhoCalcaSaia.trim(),
      tamanhoCalcado: input.tamanhoCalcado.trim(),
      restricaoAlimentar: input.restricaoAlimentar.trim() || "Nenhuma",
      deficiencia: input.deficiencia.trim() || "Nenhuma",
      programaGovernamental: input.programaGovernamental.trim() || "Nenhum",
      autorizacaoImagem: input.autorizacaoImagem,
      ativo: true,
      frenteId: input.frenteId,
      cadastradoPor: currentUser?.nome ?? "Voluntário",
      cadastradoEm: todayIso(),
      familiares: vinculos,
    };

    setState((prev) => ({
      ...prev,
      familiares: [...createdFamiliares, ...prev.familiares],
      criancas: [novaCrianca, ...prev.criancas],
      visitantes: input.visitanteId
        ? prev.visitantes.map((v) =>
            v.id === input.visitanteId
              ? { ...v, statusCadastroP02: "cadastrada", criancaCadastradaId: criancaId }
              : v
          )
        : prev.visitantes,
      auditoria: appendAudit(prev, {
        ator: currentUser?.nome ?? "Voluntário",
        frenteId: input.frenteId,
        descricao: `Criança ${novaCrianca.nome} e ${vinculos.length} familiar(es) cadastrados.`,
      }),
    }));

    const res = {
      ok: true,
      message: `Criança ${novaCrianca.nome} e vínculo familiar cadastrados com sucesso!`,
    };
    notifyToast(true, res.message);
    return res;
  };

  const updateChild: AppContextValue["updateChild"] = (criancaId, patch) => {
    setState((prev) => ({
      ...prev,
      criancas: prev.criancas.map((c) => (c.id === criancaId ? { ...c, ...patch } : c)),
    }));
    const res = { ok: true, message: "Cadastro da criança atualizado." };
    notifyToast(true, res.message);
    return res;
  };

  const toggleChildActive: AppContextValue["toggleChildActive"] = (criancaId) => {
    setState((prev) => ({
      ...prev,
      criancas: prev.criancas.map((c) =>
        c.id === criancaId ? { ...c, ativo: !c.ativo } : c
      ),
    }));
    const res = { ok: true, message: "Status da criança atualizado." };
    notifyToast(true, res.message);
    return res;
  };

  const addFamilyMemberToChild: AppContextValue["addFamilyMemberToChild"] = (criancaId, member) => {
    const famId = makeId("fam");
    const newFam: MembroFamiliar = {
      id: famId,
      nome: member.nome.trim(),
      dataNascimento: member.dataNascimento || "1990-01-01",
      genero: member.genero,
      cpf: member.cpf?.trim() || undefined,
      telefone: member.telefone.trim(),
      email: member.email?.trim() || undefined,
      profissao: member.profissao.trim() || "Não informado",
      escolaridade: member.escolaridade.trim() || "Ensino Médio Completo",
    };

    setState((prev) => ({
      ...prev,
      familiares: [newFam, ...prev.familiares],
      criancas: prev.criancas.map((c) =>
        c.id === criancaId
          ? {
              ...c,
              familiares: [
                ...c.familiares,
                {
                  familiarId: famId,
                  tipoRelacao: member.tipoRelacao,
                  responsavelLegal: member.responsavelLegal,
                },
              ],
            }
          : c
      ),
    }));
    const res = { ok: true, message: `Familiar ${newFam.nome} adicionado.` };
    notifyToast(true, res.message);
    return res;
  };

  const updateFamilyMember: AppContextValue["updateFamilyMember"] = (
    familiarId,
    patch,
    criancaId,
    vinculoPatch
  ) => {
    setState((prev) => ({
      ...prev,
      familiares: prev.familiares.map((f) => (f.id === familiarId ? { ...f, ...patch } : f)),
      criancas:
        criancaId && vinculoPatch
          ? prev.criancas.map((c) =>
              c.id === criancaId
                ? {
                    ...c,
                    familiares: c.familiares.map((l) =>
                      l.familiarId === familiarId ? { ...l, ...vinculoPatch } : l
                    ),
                  }
                : c
            )
          : prev.criancas,
    }));
    const res = { ok: true, message: "Dados do membro familiar atualizados." };
    notifyToast(true, res.message);
    return res;
  };

  const removeFamilyMemberFromChild: AppContextValue["removeFamilyMemberFromChild"] = (
    criancaId,
    familiarId
  ) => {
    const targetChild = state.criancas.find((c) => c.id === criancaId);
    if (!targetChild) return { ok: false, message: "Criança não encontrada." };
    if (targetChild.familiares.length <= 1) {
      const res = { ok: false, message: "A criança precisa manter ao menos 1 familiar vinculado." };
      notifyToast(false, res.message);
      return res;
    }
    setState((prev) => ({
      ...prev,
      criancas: prev.criancas.map((c) =>
        c.id === criancaId
          ? {
              ...c,
              familiares: c.familiares.filter((f) => f.familiarId !== familiarId),
            }
          : c
      ),
    }));
    const res = { ok: true, message: "Vínculo familiar removido." };
    notifyToast(true, res.message);
    return res;
  };

  // ---------------------------------------------------------------------------
  // EVENTOS, ESCALA E PAUTA
  // ---------------------------------------------------------------------------
  const createEvent: AppContextValue["createEvent"] = (input) => {
    const eventoId = makeId("evt");
    const especial = input.especial ?? input.tipo === "especial";
    const novoEvento: Evento = {
      id: eventoId,
      nome: input.nome.trim(),
      data: input.data,
      horario: input.horario,
      local: input.local.trim(),
      tipo: especial ? "especial" : "semanal",
      especial,
      programacao: input.programacao.trim(),
      frenteId: input.frenteId,
      status: "em_planejamento",
      criadoPor: currentUser?.nome ?? "Líder",
      criadoEm: todayIso(),
      imagens: [],
      escalacoes: [],
      pauta: [],
      visitantesPresentesIds: [],
    };
    setState((prev) => ({
      ...prev,
      eventos: [novoEvento, ...prev.eventos],
      auditoria: appendAudit(prev, {
        ator: currentUser?.nome ?? "Líder",
        frenteId: input.frenteId,
        descricao: `Evento "${novoEvento.nome}" criado para ${novoEvento.data}.`,
      }),
    }));
    const res = { ok: true, message: `Evento "${novoEvento.nome}" criado! Escale os voluntários.` };
    notifyToast(true, res.message);
    return { result: res, eventoId };
  };

  const updateEvent: AppContextValue["updateEvent"] = (eventoId, patch) => {
    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) =>
        e.id === eventoId
          ? { ...e, ...patch, tipo: patch.especial ? "especial" : patch.tipo }
          : e
      ),
    }));
    const res = { ok: true, message: "Dados do evento atualizados." };
    notifyToast(true, res.message);
    return res;
  };

  const cancelEvent: AppContextValue["cancelEvent"] = (eventoId, motivo) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    setState((prev) => {
      let nots = prev.notificacoes;
      for (const s of evt.escalacoes) {
        nots = [
          {
            id: makeId("not"),
            destinatarioId: s.voluntarioId,
            titulo: `Evento cancelado: ${evt.nome}`,
            mensagem: `O evento previsto para ${evt.data} foi cancelado. Motivo: ${motivo || "Não especificado"}.`,
            canal: "ambos",
            data: todayIso(),
            lida: false,
            linkTela: `/eventos/${evt.id}`,
          },
          ...nots,
        ];
      }
      return {
        ...prev,
        eventos: prev.eventos.map((e) => (e.id === eventoId ? { ...e, status: "cancelado" } : e)),
        notificacoes: nots,
      };
    });
    const res = { ok: true, message: "Evento cancelado e voluntários avisados." };
    notifyToast(true, res.message);
    return res;
  };

  const assignVolunteers: AppContextValue["assignVolunteers"] = (eventoId, voluntarioIds) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    if (voluntarioIds.length === 0) {
      const res = { ok: false, message: "Selecione ao menos um voluntário para a escala." };
      notifyToast(false, res.message);
      return res;
    }

    const invalidos = voluntarioIds
      .map((id) => state.voluntarios.find((v) => v.id === id))
      .filter(
        (v) => !v || v.statusSolicitacao !== "aprovada" || !v.acessoAtivo || v.certidao.status !== "valida"
      );

    if (invalidos.length > 0) {
      const nomes = invalidos.map((v) => v?.nome ?? "desconhecido").join(", ");
      const res = {
        ok: false,
        message: `Não é possível escalar voluntário(s) sem certidão válida e acesso ativo: ${nomes}.`,
      };
      notifyToast(false, res.message);
      return res;
    }

    const existingMap = new Map(evt.escalacoes.map((s) => [s.voluntarioId, s]));
    const novasEscalacoes = voluntarioIds.map((vid) => {
      const old = existingMap.get(vid);
      if (old && old.status === "confirmado") return old;
      return {
        voluntarioId: vid,
        status: "pendente" as const,
        escaladoEm: todayIso(),
      };
    });

    setState((prev) => {
      let nots = prev.notificacoes;
      for (const s of novasEscalacoes) {
        nots = [
          {
            id: makeId("not"),
            destinatarioId: s.voluntarioId,
            titulo: `Você foi escalado(a): ${evt.nome}`,
            mensagem: `Data: ${evt.data} às ${evt.horario} · Local: ${evt.local}. Confirme sua participação.`,
            canal: "ambos",
            data: todayIso(),
            lida: false,
            linkTela: `/eventos/${evt.id}/escala`,
          },
          ...nots,
        ];
      }
      return {
        ...prev,
        eventos: prev.eventos.map((e) =>
          e.id === eventoId
            ? {
                ...e,
                escalacoes: novasEscalacoes,
                status: e.status === "em_planejamento" ? "aguardando_escala" : e.status,
              }
            : e
        ),
        notificacoes: nots,
      };
    });

    const res = { ok: true, message: `Escala salva e ${novasEscalacoes.length} voluntário(s) notificados!` };
    notifyToast(true, res.message);
    return res;
  };

  const respondToAssignment: AppContextValue["respondToAssignment"] = (
    eventoId,
    voluntarioId,
    confirmado,
    motivoRecusa
  ) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    const vol = state.voluntarios.find((v) => v.id === voluntarioId);
    if (!evt || !vol) return { ok: false, message: "Escala não encontrada." };
    const lider = state.voluntarios.find((v) => v.role === "LIDER" && v.frenteId === evt.frenteId);

    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) =>
        e.id === eventoId
          ? {
              ...e,
              escalacoes: e.escalacoes.map((s) =>
                s.voluntarioId === voluntarioId
                  ? {
                      ...s,
                      status: confirmado ? "confirmado" : "recusado",
                      respondidoEm: todayIso(),
                      motivoRecusa: confirmado ? undefined : motivoRecusa?.trim() || "Indisponível",
                    }
                  : s
              ),
            }
          : e
      ),
      notificacoes:
        !confirmado && lider
          ? appendNotif(prev, {
              destinatarioId: lider.id,
              titulo: `Substituição necessária em ${evt.nome}`,
              mensagem: `${vol.nome} informou indisponibilidade. Selecione outro voluntário na escala.`,
              canal: "ambos",
              linkTela: `/eventos/${evt.id}/escala`,
            })
          : prev.notificacoes,
    }));

    const res = {
      ok: true,
      message: confirmado
        ? "Presença confirmada na escala!"
        : "Indisponibilidade registrada e líder avisado.",
    };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP03Deadline2Days: AppContextValue["simulateP03Deadline2Days"] = (eventoId) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    const lider = state.voluntarios.find((v) => v.role === "LIDER" && v.frenteId === evt.frenteId);
    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) =>
        e.id === eventoId
          ? {
              ...e,
              escalacoes: e.escalacoes.map((s) =>
                s.status === "pendente" ? { ...s, status: "prazo_esgotado" } : s
              ),
            }
          : e
      ),
      notificacoes: lider
        ? appendNotif(prev, {
            destinatarioId: lider.id,
            titulo: `Escala sem resposta no prazo (2 dias) — ${evt.nome}`,
            mensagem: "Voluntários pendentes foram marcados com prazo esgotado para substituição.",
            canal: "aplicativo",
            linkTela: `/eventos/${evt.id}/escala`,
          })
        : prev.notificacoes,
    }));
    const res = { ok: true, message: "Prazo de 2 dias aplicado aos voluntários pendentes." };
    notifyToast(true, res.message);
    return res;
  };

  const markEventProgrammed: AppContextValue["markEventProgrammed"] = (eventoId) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    const confirmados = evt.escalacoes.filter((s) => s.status === "confirmado").length;
    if (confirmados === 0) {
      const res = { ok: false, message: "Confirme ao menos 1 voluntário na escala antes de programar o evento." };
      notifyToast(false, res.message);
      return res;
    }
    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) => (e.id === eventoId ? { ...e, status: "programado" } : e)),
    }));
    const res = { ok: true, message: `Evento "${evt.nome}" marcado como PROGRAMADO!` };
    notifyToast(true, res.message);
    return res;
  };

  const simulateP03EveReminder: AppContextValue["simulateP03EveReminder"] = (eventoId) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    const confirmados = evt.escalacoes.filter((s) => s.status === "confirmado");
    setState((prev) => {
      let nots = prev.notificacoes;
      for (const s of confirmados) {
        nots = [
          {
            id: makeId("not"),
            destinatarioId: s.voluntarioId,
            titulo: `Lembrete: amanhã tem ${evt.nome}!`,
            mensagem: `${evt.data} às ${evt.horario} em ${evt.local}.`,
            canal: "ambos",
            data: todayIso(),
            lida: false,
            linkTela: `/eventos/${evt.id}`,
          },
          ...nots,
        ];
      }
      return {
        ...prev,
        eventos: prev.eventos.map((e) =>
          e.id === eventoId ? { ...e, lembreteVesperaEnviado: true } : e
        ),
        notificacoes: nots,
      };
    });
    const res = { ok: true, message: `Lembrete de véspera enviado a ${confirmados.length} voluntário(s).` };
    notifyToast(true, res.message);
    return res;
  };

  const saveAttendance: AppContextValue["saveAttendance"] = (input) => {
    const evt = state.eventos.find((e) => e.id === input.eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };

    const invalidBehavior = input.pauta.find((p) => !p.presente && p.comportamento);
    if (invalidBehavior) {
      const res = { ok: false, message: "Somente crianças presentes podem receber registro de comportamento." };
      notifyToast(false, res.message);
      return res;
    }

    const sanitizedPauta: RegistroPauta[] = input.pauta.map((p) => ({
      criancaId: p.criancaId,
      presente: p.presente,
      comportamento: p.presente ? p.comportamento : undefined,
    }));

    setState((prev) => {
      const existingNames = new Set(prev.visitantes.map((v) => v.nome.toLowerCase()));
      const updatedVisitors = prev.visitantes.map((v) => {
        const attended = input.novosVisitantesNomes.some(
          (n) => n.trim().toLowerCase() === v.nome.toLowerCase()
        );
        if (!attended) return v;
        const nextCount = v.presencasConsecutivas + 1;
        return {
          ...v,
          presencasConsecutivas: nextCount,
          recorrente: nextCount >= 4,
          ultimoEventoData: evt.data,
        };
      });

      const createdVisitors = input.novosVisitantesNomes
        .map((n) => n.trim())
        .filter((n) => n.length > 0 && !existingNames.has(n.toLowerCase()))
        .map((n) => ({
          id: makeId("vis"),
          nome: n,
          frenteId: evt.frenteId,
          presencasConsecutivas: 1,
          recorrente: false,
          ultimoEventoData: evt.data,
          statusCadastroP02: "visitante" as const,
        }));

      const visitorIds = [...createdVisitors, ...updatedVisitors]
        .filter((v) =>
          input.novosVisitantesNomes.some((n) => n.trim().toLowerCase() === v.nome.toLowerCase())
        )
        .map((v) => v.id);

      return {
        ...prev,
        visitantes: [...createdVisitors, ...updatedVisitors],
        eventos: prev.eventos.map((e) =>
          e.id === input.eventoId
            ? {
                ...e,
                pauta: sanitizedPauta,
                pautaSalvaEm: todayIso(),
                pautaViaPapel: input.viaPapel,
                visitantesPresentesIds: visitorIds,
              }
            : e
        ),
        auditoria: appendAudit(prev, {
          ator: currentUser?.nome ?? "Voluntário",
          frenteId: evt.frenteId,
          descricao: `Chamada gravada em "${evt.nome}" (${sanitizedPauta.filter((p) => p.presente).length} presentes).`,
        }),
      };
    });

    const res = {
      ok: true,
      message: `Chamada salva! ${sanitizedPauta.filter((p) => p.presente).length} criança(s) presentes registradas.`,
    };
    notifyToast(true, res.message);
    return res;
  };

  const attachEventImage: AppContextValue["attachEventImage"] = (eventoId, titulo, url) => {
    if (!titulo.trim()) return { ok: false, message: "Informe o título ou legenda da imagem." };
    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) =>
        e.id === eventoId
          ? {
              ...e,
              imagens: [
                ...e.imagens,
                {
                  id: makeId("img"),
                  titulo: titulo.trim(),
                  url,
                  enviadoPor: currentUser?.nome ?? "Voluntário",
                  enviadoEm: todayIso(),
                },
              ],
            }
          : e
      ),
    }));
    const res = { ok: true, message: "Imagem registrada no evento!" };
    notifyToast(true, res.message);
    return res;
  };

  const closeEvent: AppContextValue["closeEvent"] = (eventoId) => {
    const evt = state.eventos.find((e) => e.id === eventoId);
    if (!evt) return { ok: false, message: "Evento não encontrado." };
    if (!evt.pautaSalvaEm) {
      const res = { ok: false, message: "Realize e grave a chamada (pauta) antes de encerrar o evento." };
      notifyToast(false, res.message);
      return res;
    }
    setState((prev) => ({
      ...prev,
      eventos: prev.eventos.map((e) =>
        e.id === eventoId
          ? {
              ...e,
              status: "encerrado",
              encerradoPor: currentUser?.nome ?? "Líder",
              encerradoEm: todayIso(),
            }
          : e
      ),
    }));
    const res = { ok: true, message: `Evento "${evt.nome}" encerrado com sucesso!` };
    notifyToast(true, res.message);
    return res;
  };

  // ---------------------------------------------------------------------------
  // DOAÇÕES, ESTOQUE E REPASSES (SINCRONIZANDO TIPOITEMDOACAO)
  // ---------------------------------------------------------------------------
  const registerDonation: AppContextValue["registerDonation"] = (input) => {
    if (input.tipo === "dinheiro") {
      if (!input.valor || input.valor <= 0) {
        const res = { ok: false, message: "Informe um valor válido em reais para a doação." };
        notifyToast(false, res.message);
        return res;
      }
      const novaDoacao: Doacao = {
        id: makeId("doa"),
        frenteId: input.frenteId,
        data: input.data,
        tipo: "dinheiro",
        valor: input.valor,
        observacao: input.observacao?.trim(),
        registradoPor: currentUser?.nome ?? "Voluntário",
        registradoEm: todayIso(),
      };
      setState((prev) => ({
        ...prev,
        doacoes: [novaDoacao, ...prev.doacoes],
      }));
      const res = { ok: true, message: "Doação financeira registrada sem dados do doador." };
      notifyToast(true, res.message);
      return res;
    }

    const validItems = (input.itens ?? []).filter((i) => i.quantidade > 0);
    let createdProdId: string | null = null;
    if (input.novoProduto && input.novoProduto.descricao.trim() && input.novoProduto.quantidade > 0) {
      createdProdId = makeId("prod");
    }

    if (validItems.length === 0 && !createdProdId) {
      const res = { ok: false, message: "Informe ao menos um item e quantidade válida." };
      notifyToast(false, res.message);
      return res;
    }

    let releasedWaitCount = 0;

    setState((prev) => {
      let nextEstoque = [...prev.estoque];
      const itemRecords: ItemDoacaoRegistro[] = [];

      for (const it of validItems) {
        const prod = nextEstoque.find((p) => p.id === it.produtoId);
        if (!prod) continue;
        itemRecords.push({
          id: makeId("di"),
          produtoId: it.produtoId,
          categoria: prod.categoria,
          quantidade: it.quantidade,
          status: it.status,
        });
        nextEstoque = nextEstoque.map((p) =>
          p.id === it.produtoId
            ? {
                ...p,
                quantidadeTotalHistorica: p.quantidadeTotalHistorica + it.quantidade,
                quantidadeEstoque:
                  it.status === "Em estoque"
                    ? p.quantidadeEstoque + it.quantidade
                    : p.quantidadeEstoque,
              }
            : p
        );
      }

      if (createdProdId && input.novoProduto) {
        const np = input.novoProduto;
        nextEstoque.push({
          id: createdProdId,
          frenteId: input.frenteId,
          descricao: np.descricao.trim(),
          categoria: np.categoria,
          unidade: np.unidade.trim() || "unid.",
          quantidadeEstoque: np.status === "Em estoque" ? np.quantidade : 0,
          quantidadeTotalHistorica: np.quantidade,
        });
        itemRecords.push({
          id: makeId("di"),
          produtoId: createdProdId,
          categoria: np.categoria,
          quantidade: np.quantidade,
          status: np.status,
        });
      }

      // FIFO waitlist release
      const estoqueVirtual = new Map<string, number>();
      nextEstoque.forEach((p) => estoqueVirtual.set(p.id, p.quantidadeEstoque));
      prev.repasses
        .filter((r) => r.status === "pronto_entrega")
        .forEach((r) =>
          r.itens.forEach((it) =>
            estoqueVirtual.set(it.produtoId, (estoqueVirtual.get(it.produtoId) ?? 0) - it.quantidade)
          )
        );

      const newRepasses: Repasse[] = [];
      const sortedWait = [...prev.listaEspera].sort((a, b) =>
        a.dataEntrada.localeCompare(b.dataEntrada)
      );

      const updatedWaitIds = new Set<string>();
      for (const wait of sortedWait) {
        if (wait.frenteId !== input.frenteId || wait.status !== "aguardando_estoque") continue;
        const disponivel = estoqueVirtual.get(wait.produtoId) ?? 0;
        if (disponivel >= wait.quantidade) {
          estoqueVirtual.set(wait.produtoId, disponivel - wait.quantidade);
          updatedWaitIds.add(wait.id);
          releasedWaitCount++;
          newRepasses.push({
            id: makeId("rep"),
            frenteId: wait.frenteId,
            criancaId: wait.criancaId,
            data: todayIso(),
            necessidadeIdentificada: wait.necessidadeApoioSocial,
            apoioAssistenteSocial: "Fila de espera atendida por reposição",
            itens: [{ produtoId: wait.produtoId, quantidade: wait.quantidade }],
            status: "pronto_entrega",
            registradoPor: currentUser?.nome ?? "Sistema",
            registradoEm: todayIso(),
          });
        }
      }

      const novaDoacao: Doacao = {
        id: makeId("doa"),
        frenteId: input.frenteId,
        data: input.data,
        tipo: "produtos",
        itens: itemRecords,
        observacao: input.observacao?.trim(),
        registradoPor: currentUser?.nome ?? "Voluntário",
        registradoEm: todayIso(),
      };

      return {
        ...prev,
        estoque: nextEstoque,
        doacoes: [novaDoacao, ...prev.doacoes],
        repasses: [...newRepasses, ...prev.repasses],
        listaEspera: prev.listaEspera.map((w) =>
          updatedWaitIds.has(w.id) ? { ...w, status: "pronto_entrega" } : w
        ),
      };
    });

    const msg =
      releasedWaitCount > 0
        ? `Doação registrada! Estoque atualizado e ${releasedWaitCount} pedido(s) da fila liberados.`
        : "Doação de itens registrada e estoque atualizado!";
    notifyToast(true, msg);
    return { ok: true, message: msg };
  };

  const updateDonationItem: AppContextValue["updateDonationItem"] = (doacaoId, itemId, patch) => {
    if (patch.quantidade <= 0) {
      const res = { ok: false, message: "Quantidade deve ser maior que zero." };
      notifyToast(false, res.message);
      return res;
    }

    setState((prev) => {
      const targetDoacao = prev.doacoes.find((d) => d.id === doacaoId);
      const oldItem = targetDoacao?.itens?.find((i) => i.id === itemId);
      if (!targetDoacao || !oldItem) return prev;

      const oldInStock = oldItem.status === "Em estoque" ? oldItem.quantidade : 0;
      const newInStock = patch.status === "Em estoque" ? patch.quantidade : 0;
      const deltaStock = newInStock - oldInStock;
      const deltaTotal = patch.quantidade - oldItem.quantidade;

      return {
        ...prev,
        estoque: prev.estoque.map((p) =>
          p.id === oldItem.produtoId
            ? {
                ...p,
                quantidadeEstoque: Math.max(0, p.quantidadeEstoque + deltaStock),
                quantidadeTotalHistorica: Math.max(0, p.quantidadeTotalHistorica + deltaTotal),
              }
            : p
        ),
        doacoes: prev.doacoes.map((d) =>
          d.id === doacaoId
            ? {
                ...d,
                itens: (d.itens ?? []).map((i) =>
                  i.id === itemId
                    ? { ...i, quantidade: patch.quantidade, status: patch.status }
                    : i
                ),
              }
            : d
        ),
      };
    });

    const res = { ok: true, message: "Item de doação e saldo em estoque atualizados!" };
    notifyToast(true, res.message);
    return res;
  };

  const registerRepasseOrWaitlist: AppContextValue["registerRepasseOrWaitlist"] = (input) => {
    const itensValidos = input.itens.filter((i) => i.quantidade > 0);
    if (itensValidos.length === 0) {
      return { ok: false, message: "Selecione ao menos 1 item e quantidade para o repasse." };
    }

    const itensDisponiveis: { produtoId: string; quantidade: number }[] = [];
    const itensFaltantes: ItemListaEspera[] = [];

    for (const item of itensValidos) {
      const prod = state.estoque.find((p) => p.id === item.produtoId);
      if (!prod) continue;
      if (prod.quantidadeEstoque >= item.quantidade) {
        itensDisponiveis.push(item);
      } else {
        itensFaltantes.push({
          id: makeId("wait"),
          frenteId: input.frenteId,
          criancaId: input.criancaId,
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          dataEntrada: new Date().toISOString(),
          necessidadeApoioSocial:
            input.necessidadeIdentificada.trim() || "Necessidade identificada com apoio social",
          status: "aguardando_estoque",
        });
      }
    }

    setState((prev) => {
      const newRepasses: Repasse[] =
        itensDisponiveis.length > 0
          ? [
              {
                id: makeId("rep"),
                frenteId: input.frenteId,
                criancaId: input.criancaId,
                data: todayIso(),
                necessidadeIdentificada: input.necessidadeIdentificada.trim(),
                apoioAssistenteSocial: input.apoioAssistenteSocial.trim() || "Assistente social",
                itens: itensDisponiveis,
                status: "pronto_entrega",
                registradoPor: currentUser?.nome ?? "Voluntário",
                registradoEm: todayIso(),
              },
            ]
          : [];

      return {
        ...prev,
        repasses: [...newRepasses, ...prev.repasses],
        listaEspera: [...prev.listaEspera, ...itensFaltantes],
      };
    });

    if (itensFaltantes.length > 0 && itensDisponiveis.length === 0) {
      const msg = "Sem estoque suficiente: pedido incluído na fila de espera.";
      notifyToast(true, msg);
      return { ok: true, message: msg };
    }
    const msg =
      itensFaltantes.length > 0
        ? "Repasse parcial preparado e item faltante incluído na fila de espera."
        : "Repasse preparado! Confirme a entrega para baixar o estoque.";
    notifyToast(true, msg);
    return { ok: true, message: msg };
  };

  const confirmDelivery: AppContextValue["confirmDelivery"] = (repasseId) => {
    const rep = state.repasses.find((r) => r.id === repasseId);
    if (!rep) return { ok: false, message: "Repasse não encontrado." };

    for (const item of rep.itens) {
      const prod = state.estoque.find((p) => p.id === item.produtoId);
      if (!prod || prod.quantidadeEstoque < item.quantidade) {
        const res = { ok: false, message: `Estoque insuficiente para ${prod?.descricao ?? item.produtoId}.` };
        notifyToast(false, res.message);
        return res;
      }
    }

    setState((prev) => ({
      ...prev,
      estoque: prev.estoque.map((p) => {
        const used = rep.itens.find((i) => i.produtoId === p.id);
        if (!used) return p;
        return { ...p, quantidadeEstoque: Math.max(0, p.quantidadeEstoque - used.quantidade) };
      }),
      repasses: prev.repasses.map((r) =>
        r.id === repasseId
          ? {
              ...r,
              status: "entregue",
              entreguePor: currentUser?.nome ?? "Voluntário",
              entregueEm: todayIso(),
            }
          : r
      ),
      listaEspera: prev.listaEspera.map((w) =>
        w.criancaId === rep.criancaId &&
        w.status === "pronto_entrega" &&
        rep.itens.some((it) => it.produtoId === w.produtoId)
          ? { ...w, status: "entregue" }
          : w
      ),
    }));

    const res = { ok: true, message: "Entrega confirmada e estoque atualizado!" };
    notifyToast(true, res.message);
    return res;
  };

  // ---------------------------------------------------------------------------
  // DESPESAS E PRESTAÇÃO DE CONTAS
  // ---------------------------------------------------------------------------
  const registerExpense: AppContextValue["registerExpense"] = (input) => {
    if (input.eventoId) {
      const evt = state.eventos.find((e) => e.id === input.eventoId);
      if (!evt || evt.frenteId !== input.frenteId) {
        const res = {
          ok: false,
          message: "Despesa recusada: o evento selecionado pertence a outra frente.",
        };
        notifyToast(false, res.message);
        return res;
      }
    }
    if (!input.valor || input.valor <= 0) {
      const res = { ok: false, message: "Informe um valor válido maior que zero." };
      notifyToast(false, res.message);
      return res;
    }

    const novaDespesa: Despesa = {
      id: makeId("desp"),
      frenteId: input.frenteId,
      data: input.data,
      valor: input.valor,
      categoria: input.categoria,
      descricao: input.descricao.trim(),
      comprovanteNome: input.semComprovante ? undefined : input.comprovanteNome?.trim() || undefined,
      semComprovante: input.semComprovante,
      eventoId: input.eventoId || undefined,
      registradoPor: currentUser?.nome ?? "Voluntário",
      registradoEm: todayIso(),
    };

    setState((prev) => ({
      ...prev,
      despesas: [novaDespesa, ...prev.despesas],
      auditoria: appendAudit(prev, {
        ator: currentUser?.nome ?? "Voluntário",
        frenteId: input.frenteId,
        descricao: `Despesa de R$ ${novaDespesa.valor.toFixed(2)} (${novaDespesa.categoria}) registrada.`,
      }),
    }));

    const res = { ok: true, message: "Despesa registrada com sucesso!" };
    notifyToast(true, res.message);
    return res;
  };

  const updateExpense: AppContextValue["updateExpense"] = (despesaId, patch) => {
    const existing = state.despesas.find((d) => d.id === despesaId);
    if (!existing) return { ok: false, message: "Despesa não encontrada." };
    if (patch.eventoId) {
      const evt = state.eventos.find((e) => e.id === patch.eventoId);
      if (!evt || evt.frenteId !== existing.frenteId) {
        const res = { ok: false, message: "Evento selecionado pertence a outra frente." };
        notifyToast(false, res.message);
        return res;
      }
    }
    setState((prev) => ({
      ...prev,
      despesas: prev.despesas.map((d) =>
        d.id === despesaId
          ? {
              ...d,
              ...patch,
              comprovanteNome: patch.semComprovante
                ? undefined
                : patch.comprovanteNome?.trim() || d.comprovanteNome,
              eventoId: patch.eventoId || undefined,
            }
          : d
      ),
    }));
    const res = { ok: true, message: "Despesa atualizada com sucesso!" };
    notifyToast(true, res.message);
    return res;
  };

  const generateAccountabilityReport: AppContextValue["generateAccountabilityReport"] = (
    ano,
    frenteId
  ) => {
    const existing = state.prestacoes.find((p) => p.ano === ano && p.frenteId === frenteId);
    const actor = currentUser?.nome ?? "Líder";
    const today = todayIso();

    setState((prev) => {
      if (existing) {
        return {
          ...prev,
          prestacoes: prev.prestacoes.map((p) =>
            p.id === existing.id
              ? {
                  ...p,
                  status: "gerado",
                  geradoPor: actor,
                  geradoEm: today,
                  historico: [
                    ...p.historico,
                    { data: today, ator: actor, evento: `Relatório PDF ${ano} gerado.` },
                  ],
                }
              : p
          ),
        };
      }
      const novoCiclo: CicloPrestacaoContas = {
        id: makeId("prest"),
        ano,
        frenteId,
        status: "gerado",
        geradoPor: actor,
        geradoEm: today,
        historico: [{ data: today, ator: actor, evento: `Relatório PDF ${ano} gerado.` }],
      };
      return { ...prev, prestacoes: [novoCiclo, ...prev.prestacoes] };
    });

    const res = { ok: true, message: `Relatório ${ano} gerado em PDF!` };
    notifyToast(true, res.message);
    return res;
  };

  const sendReportToAccountant: AppContextValue["sendReportToAccountant"] = (ano, frenteId) => {
    const actor = currentUser?.nome ?? "Líder";
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      prestacoes: prev.prestacoes.map((p) =>
        p.ano === ano && p.frenteId === frenteId
          ? {
              ...p,
              status: "enviado_contador",
              enviadoEm: today,
              historico: [
                ...p.historico,
                { data: today, ator: actor, evento: "Relatório enviado ao contador (prazo 1 mês)." },
              ],
            }
          : p
      ),
    }));
    const res = { ok: true, message: "Relatório enviado ao contador! Aguardando retorno em até 1 mês." };
    notifyToast(true, res.message);
    return res;
  };

  const simulateAccountantConfirm: AppContextValue["simulateAccountantConfirm"] = (cicloId, obs) => {
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      prestacoes: prev.prestacoes.map((p) =>
        p.id === cicloId
          ? {
              ...p,
              status: "concluida",
              retornoContadorEm: today,
              observacaoContador: obs?.trim() || "Prestação de contas conferida e aprovada.",
              historico: [
                ...p.historico,
                { data: today, ator: "Contador", evento: "Prestação de contas aprovada." },
              ],
            }
          : p
      ),
    }));
    const res = { ok: true, message: "Prestação de contas concluída e aprovada pelo contador!" };
    notifyToast(true, res.message);
    return res;
  };

  const simulateAccountantCorrection: AppContextValue["simulateAccountantCorrection"] = (
    cicloId,
    motivo
  ) => {
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      prestacoes: prev.prestacoes.map((p) =>
        p.id === cicloId
          ? {
              ...p,
              status: "correcao_solicitada",
              retornoContadorEm: today,
              observacaoContador: motivo.trim() || "Revisar comprovantes antes de reenviar.",
              historico: [
                ...p.historico,
                { data: today, ator: "Contador", evento: `Correção solicitada: ${motivo}` },
              ],
            }
          : p
      ),
    }));
    const res = { ok: true, message: "Solicitação de correção registrada. Reabra despesas e reenvie." };
    notifyToast(false, res.message);
    return res;
  };

  const simulateAccountantTimeout: AppContextValue["simulateAccountantTimeout"] = (cicloId) => {
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      prestacoes: prev.prestacoes.map((p) =>
        p.id === cicloId
          ? {
              ...p,
              status: "prazo_esgotado",
              observacaoContador: "Prazo de 1 mês encerrado sem confirmação do contador.",
              historico: [
                ...p.historico,
                { data: today, ator: "Sistema", evento: "Prazo de 1 mês expirado." },
              ],
            }
          : p
      ),
    }));
    const res = { ok: false, message: "Ciclo encerrado após 1 mês sem resposta do contador." };
    notifyToast(false, res.message);
    return res;
  };

  const value: AppContextValue = {
    state,
    hydrated,
    currentUser,
    toast,
    clearToast,
    login,
    switchPersona,
    logout,
    resetDemoData,
    requestPasswordRecovery,
    changePassword,
    updateVolunteerProfile,
    updateWeeklyAvailability,
    markNotificationRead,
    markAllNotificationsRead,
    submitVolunteerApplication,
    validateCertificate,
    approveVolunteer,
    rejectVolunteer,
    simulateP01LeaderTimeout,
    submitRenewedCertificate,
    simulateP01CertWarning7Days,
    simulateP01CertExpired,
    deliverPaperFormToVisitor,
    simulateFamilyReturnsForm,
    simulateP02FormTimeout,
    returnIncompleteForm,
    registerChildAndFamily,
    updateChild,
    toggleChildActive,
    addFamilyMemberToChild,
    updateFamilyMember,
    removeFamilyMemberFromChild,
    createEvent,
    updateEvent,
    cancelEvent,
    assignVolunteers,
    respondToAssignment,
    simulateP03Deadline2Days,
    markEventProgrammed,
    simulateP03EveReminder,
    saveAttendance,
    attachEventImage,
    closeEvent,
    registerDonation,
    updateDonationItem,
    registerRepasseOrWaitlist,
    confirmDelivery,
    registerExpense,
    updateExpense,
    generateAccountabilityReport,
    sendReportToAccountant,
    simulateAccountantConfirm,
    simulateAccountantCorrection,
    simulateAccountantTimeout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}
