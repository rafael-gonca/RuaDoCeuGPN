export const ESTADOS_BR = [
  "Acre - AC",
  "Alagoas - AL",
  "Amapá - AP",
  "Amazonas - AM",
  "Bahia - BA",
  "Ceará - CE",
  "Distrito Federal - DF",
  "Espírito Santo - ES",
  "Goiás - GO",
  "Maranhão - MA",
  "Mato Grosso - MT",
  "Mato Grosso do Sul - MS",
  "Minas Gerais - MG",
  "Pará - PA",
  "Paraíba - PB",
  "Paraná - PR",
  "Pernambuco - PE",
  "Piauí - PI",
  "Rio de Janeiro - RJ",
  "Rio Grande do Norte - RN",
  "Rio Grande do Sul - RS",
  "Rondônia - RO",
  "Roraima - RR",
  "Santa Catarina - SC",
  "São Paulo - SP",
  "Sergipe - SE",
  "Tocantins - TO",
] as const;

export const ESCOLARIDADES = [
  "Sem escolaridade",
  "Educação Infantil",
  "CA (Alfabetização)",
  "Maternal I",
  "Maternal II",
  "Maternal III",
  "Jardim I",
  "Jardim II",
  "Jardim III",
  "1° Ano do Ensino Fundamental",
  "2° Ano do Ensino Fundamental",
  "3° Ano do Ensino Fundamental",
  "4° Ano do Ensino Fundamental",
  "5° Ano do Ensino Fundamental",
  "6° Ano do Ensino Fundamental",
  "7° Ano do Ensino Fundamental",
  "8° Ano do Ensino Fundamental",
  "9° Ano do Ensino Fundamental",
  "Ensino Fundamental Incompleto",
  "Ensino Fundamental Completo",
  "1° Ano do Ensino Médio",
  "2° Ano do Ensino Médio",
  "3° Ano do Ensino Médio",
  "4° Ano do Ensino Médio",
  "Ensino Médio Incompleto",
  "Ensino Médio Completo",
  "Ensino Superior Incompleto",
  "Ensino Superior Completo",
] as const;

export const PARENTESCOS = [
  "Mãe",
  "Pai",
  "Tio / Tia",
  "Irmão / Irmã",
  "Primo / Prima",
  "Avô / Avó",
  "Bisavô / Bisavó",
  "Outro",
] as const;

export const TAMANHOS_ROUPA = [
  "RN",
  "0-3 meses",
  "3-6 meses",
  "6–9 meses",
  "9–12 meses",
  "12–18 meses",
  "18–24 meses",
  "2 anos",
  "4 anos",
  "6 anos",
  "8 anos",
  "10 anos",
  "12 anos",
  "14 anos",
  "16 anos",
  "PP",
  "P",
  "M",
  "G",
  "GG",
] as const;

export const CATEGORIAS_DOACAO = [
  "Alimento",
  "Vestuário",
  "Dinheiro",
  "Produto de limpeza",
  "Higiene pessoal",
  "Brinquedo",
  "Outros",
] as const;

export const STATUS_DOACAO = ["Em estoque", "Entregue"] as const;

export const CATEGORIAS_DESPESA = [
  "Lanche",
  "Materiais",
  "Doação",
  "Outros",
] as const;

export const DIAS_SEMANA = [
  { key: "seg", label: "Segunda" },
  { key: "ter", label: "Terça" },
  { key: "qua", label: "Quarta" },
  { key: "qui", label: "Quinta" },
  { key: "sex", label: "Sexta" },
  { key: "sab", label: "Sábado" },
  { key: "dom", label: "Domingo" },
] as const;

export const HORARIOS_30MIN: string[] = Array.from({ length: 48 }, (_, idx) => {
  const hh = String(Math.floor(idx / 2)).padStart(2, "0");
  const mm = idx % 2 === 0 ? "00" : "30";
  return `${hh}:${mm}`;
});

export const GENEROS = ["Feminino", "Masculino"] as const;
