import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Despesa, Doacao, Frente, ProdutoEstoque } from "@/types/domain";
import { formatCurrencyBRL, formatDateBR } from "@/lib/format";

export interface ReportPdfParams {
  ano: number;
  frenteNome: string;
  geradoPor: string;
  doacoes: Doacao[];
  despesas: Despesa[];
  estoque: ProdutoEstoque[];
  frentes: Frente[];
}

export function generateAccountabilityPdf(params: ReportPdfParams): void {
  const { ano, frenteNome, geradoPor, doacoes, despesas, estoque, frentes } = params;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const frenteLookup = new Map(frentes.map((f) => [f.id, f.nome]));
  const produtoLookup = new Map(estoque.map((p) => [p.id, `${p.descricao} (${p.unidade})`]));

  doc.setFillColor(30, 109, 246);
  doc.rect(0, 0, 210, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("Instituto Rua do Céu", 14, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`Relatório de Prestação de Contas · Ano ${ano}`, 14, 22);
  doc.setFontSize(9);
  doc.text(
    `Escopo: ${frenteNome} · Gerado por ${geradoPor} em ${formatDateBR(new Date().toISOString().slice(0, 10))}`,
    14,
    28
  );

  const totalDoacoesDinheiro = doacoes
    .filter((d) => d.tipo === "dinheiro")
    .reduce((acc, d) => acc + (d.valor || 0), 0);
  const totalDespesas = despesas.reduce((acc, d) => acc + d.valor, 0);
  const saldo = totalDoacoesDinheiro - totalDespesas;
  const semComprovanteCount = despesas.filter((d) => d.semComprovante).length;

  doc.setFillColor(242, 247, 255);
  doc.roundedRect(14, 38, 182, 22, 3, 3, "F");
  doc.setTextColor(9, 23, 71);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Total Arrecadado (Dinheiro): ${formatCurrencyBRL(totalDoacoesDinheiro)}`, 18, 46);
  doc.text(`Total de Despesas: ${formatCurrencyBRL(totalDespesas)}`, 108, 46);
  doc.text(`Saldo do Período: ${formatCurrencyBRL(saldo)}`, 18, 54);
  doc.text(`Despesas sem comprovante: ${semComprovanteCount}`, 108, 54);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(12, 41, 171);
  doc.text("1. Doações Registradas (sem identificação de doador)", 14, 70);

  autoTable(doc, {
    startY: 73,
    head: [["Data", "Frente", "Tipo", "Detalhes / Valor", "Registrado por"]],
    body:
      doacoes.length > 0
        ? doacoes.map((d) => [
            formatDateBR(d.data),
            frenteLookup.get(d.frenteId) ?? d.frenteId,
            d.tipo === "dinheiro" ? "Dinheiro" : "Produtos",
            d.tipo === "dinheiro"
              ? formatCurrencyBRL(d.valor || 0)
              : (d.itens || [])
                  .map(
                    (i) =>
                      `${i.quantidade}x ${produtoLookup.get(i.produtoId) ?? i.produtoId} (${i.status})`
                  )
                  .join(", "),
            d.registradoPor,
          ])
        : [["—", "—", "—", "Nenhuma doação registrada para os filtros selecionados.", "—"]],
    headStyles: { fillColor: [30, 109, 246], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
  });

  const afterDonationsY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(12, 41, 171);
  doc.text("2. Despesas Registradas", 14, afterDonationsY + 10);

  autoTable(doc, {
    startY: afterDonationsY + 13,
    head: [["Data", "Frente", "Categoria", "Descrição", "Comprovante", "Valor"]],
    body:
      despesas.length > 0
        ? despesas.map((d) => [
            formatDateBR(d.data),
            frenteLookup.get(d.frenteId) ?? d.frenteId,
            d.categoria,
            d.descricao,
            d.semComprovante ? "SEM COMPROVANTE" : d.comprovanteNome || "Anexado",
            formatCurrencyBRL(d.valor),
          ])
        : [["—", "—", "—", "Nenhuma despesa registrada para os filtros selecionados.", "—", "—"]],
    headStyles: { fillColor: [12, 41, 171], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
  });

  const safeSlug = frenteNome
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  doc.save(`prestacao-contas-${ano}-${safeSlug}.pdf`);
}
