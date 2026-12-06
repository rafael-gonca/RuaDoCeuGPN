import type {
  CATEGORIAS_DESPESA,
  CATEGORIAS_DOACAO,
  DIAS_SEMANA,
  PARENTESCOS,
  STATUS_DOACAO,
} from "@/data/options";

export type UserRole = "CANDIDATO" | "VOLUNTARIO" | "LIDER" | "COORDENACAO";

export type ScreenId =
  | "T01"
  | "T02"
  | "T03"
  | "T04"
  | "T05"
  | "T06"
  | "T07"
  | "T08"
  | "T09"
  | "T10"
  | "T11"
  | "T12"
  | "T13"
  | "T14"
  | "T15"
  | "T16"
  | "T17"
  | "T18"
  | "T19"
  | "T20";

export type DiaKey = (typeof DIAS_SEMANA)[number]["key"];

export interface HorarioDia {
  indisponivel: boolean;
  inicio: string;
  fim: string;
}

export type DisponibilidadeSemanal = Record<DiaKey, HorarioDia>;

export interface Frente {
  id: string;
  nome: string;
  bairro: string;
  cidade: string;
  estado: string;
  contaBancaria?: string;
}

export type CertidaoStatus = "em_validacao" | "valida" | "invalida" | "vencida";

export interface CertidaoCriminal {
  id: string;
  arquivoNome: string;
  dataEmissao: string;
  dataVencimento: string;
  status: CertidaoStatus;
  validadoPor?: string;
  validadoEm?: string;
  observacao?: string;
}

export type SolicitacaoStatus = "em_espera" | "aprovada" | "reprovada" | "expirada";

export interface UsuarioVoluntario {
  id: string;
  nome: string;
  cpf: string;
  dataNascimento: string;
  endereco: string;
  sexo: "Feminino" | "Masculino" | "Outro";
  email: string;
  telefone: string;
  senhaDemo: string;
  role: UserRole;
  frenteId: string;
  disponibilidade: string[];
  disponibilidadeSemanal: DisponibilidadeSemanal;
  statusSolicitacao: SolicitacaoStatus;
  acessoAtivo: boolean;
  dataSolicitacao: string;
  dataAprovacao?: string;
  aprovadoPor?: string;
  motivoReprovacao?: string;
  certidao: CertidaoCriminal;
}

export type ParentescoTipo = (typeof PARENTESCOS)[number];

export interface MembroFamiliar {
  id: string;
  nome: string;
  dataNascimento: string;
  genero: "Feminino" | "Masculino";
  cpf?: string;
  telefone: string;
  email?: string;
  profissao: string;
  escolaridade: string;
}

export interface VinculoFamiliar {
  familiarId: string;
  tipoRelacao: ParentescoTipo;
  responsavelLegal: boolean;
}

export interface Crianca {
  id: string;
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
  ativo: boolean;
  frenteId: string;
  cadastradoPor: string;
  cadastradoEm: string;
  familiares: VinculoFamiliar[];
}

export type VisitanteStatusP02 =
  | "visitante"
  | "ficha_entregue"
  | "ficha_devolvida"
  | "ficha_incompleta"
  | "cadastrada"
  | "encerrado_prazo";

export interface Visitante {
  id: string;
  nome: string;
  frenteId: string;
  presencasConsecutivas: number;
  recorrente: boolean;
  ultimoEventoData?: string;
  statusCadastroP02: VisitanteStatusP02;
  dataEntregaFicha?: string;
  observacaoFicha?: string;
  criancaCadastradaId?: string;
}

export type EventoTipo = "semanal" | "especial";
export type EventoStatus =
  | "em_planejamento"
  | "aguardando_escala"
  | "programado"
  | "encerrado"
  | "cancelado";

export type EscalacaoStatus = "pendente" | "confirmado" | "recusado" | "prazo_esgotado";

export interface EscalacaoEvento {
  voluntarioId: string;
  status: EscalacaoStatus;
  escaladoEm: string;
  respondidoEm?: string;
  motivoRecusa?: string;
}

export interface RegistroPauta {
  criancaId: string;
  presente: boolean;
  comportamento?: "bom" | "mau";
}

export interface Evento {
  id: string;
  nome: string;
  data: string;
  horario: string;
  local: string;
  tipo: EventoTipo;
  especial: boolean;
  programacao: string;
  frenteId: string;
  status: EventoStatus;
  criadoPor: string;
  criadoEm: string;
  lembreteVesperaEnviado?: boolean;
  encerradoPor?: string;
  encerradoEm?: string;
  imagens: { id: string; titulo: string; url?: string; enviadoPor: string; enviadoEm: string }[];
  escalacoes: EscalacaoEvento[];
  pauta: RegistroPauta[];
  pautaSalvaEm?: string;
  pautaViaPapel?: boolean;
  visitantesPresentesIds: string[];
}

export type CategoriaDoacao = (typeof CATEGORIAS_DOACAO)[number];
export type StatusDoacaoItem = (typeof STATUS_DOACAO)[number];

export interface ProdutoEstoque {
  id: string;
  frenteId: string;
  descricao: string;
  categoria: Exclude<CategoriaDoacao, "Dinheiro">;
  unidade: string;
  quantidadeEstoque: number;
  quantidadeTotalHistorica: number;
}

export interface ItemDoacaoRegistro {
  id: string;
  produtoId: string;
  categoria: CategoriaDoacao;
  quantidade: number;
  status: StatusDoacaoItem;
}

export interface Doacao {
  id: string;
  frenteId: string;
  data: string;
  tipo: "dinheiro" | "produtos";
  valor?: number;
  itens?: ItemDoacaoRegistro[];
  observacao?: string;
  registradoPor: string;
  registradoEm: string;
}

export type ListaEsperaStatus = "aguardando_estoque" | "pronto_entrega" | "entregue";

export interface ItemListaEspera {
  id: string;
  frenteId: string;
  criancaId: string;
  produtoId: string;
  quantidade: number;
  dataEntrada: string;
  necessidadeApoioSocial: string;
  status: ListaEsperaStatus;
}

export interface Repasse {
  id: string;
  frenteId: string;
  criancaId: string;
  data: string;
  necessidadeIdentificada: string;
  apoioAssistenteSocial: string;
  itens: { produtoId: string; quantidade: number }[];
  status: "pronto_entrega" | "entregue";
  registradoPor: string;
  registradoEm: string;
  entreguePor?: string;
  entregueEm?: string;
}

export type CategoriaDespesa = (typeof CATEGORIAS_DESPESA)[number];

export interface Despesa {
  id: string;
  frenteId: string;
  data: string;
  valor: number;
  categoria: CategoriaDespesa;
  descricao: string;
  comprovanteNome?: string;
  semComprovante: boolean;
  eventoId?: string;
  registradoPor: string;
  registradoEm: string;
}

export type PrestacaoStatus =
  | "em_conferencia"
  | "gerado"
  | "enviado_contador"
  | "correcao_solicitada"
  | "concluida"
  | "prazo_esgotado";

export interface CicloPrestacaoContas {
  id: string;
  ano: number;
  frenteId: string;
  status: PrestacaoStatus;
  geradoPor?: string;
  geradoEm?: string;
  enviadoEm?: string;
  retornoContadorEm?: string;
  observacaoContador?: string;
  historico: { data: string; ator: string; evento: string }[];
}

export interface Notificacao {
  id: string;
  destinatarioId: string;
  titulo: string;
  mensagem: string;
  canal: "aplicativo" | "email" | "ambos";
  data: string;
  lida: boolean;
  linkTela: string;
}

export interface AuditEvent {
  id: string;
  ator: string;
  frenteId?: string;
  descricao: string;
  timestamp: string;
}

export interface AppState {
  currentUserId: string | null;
  frentes: Frente[];
  voluntarios: UsuarioVoluntario[];
  familiares: MembroFamiliar[];
  criancas: Crianca[];
  visitantes: Visitante[];
  eventos: Evento[];
  estoque: ProdutoEstoque[];
  doacoes: Doacao[];
  listaEspera: ItemListaEspera[];
  repasses: Repasse[];
  despesas: Despesa[];
  prestacoes: CicloPrestacaoContas[];
  notificacoes: Notificacao[];
  auditoria: AuditEvent[];
}
