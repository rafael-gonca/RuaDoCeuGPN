import { test, expect, type Page } from "@playwright/test";

async function loginAs(page: Page, email = "deyse@ruadoceu.org.br", senha = "123456") {
  await page.goto("/login");
  await page.getByPlaceholder("E-mail").fill(email);
  await page.getByPlaceholder("Senha").fill(senha);
  await page.getByRole("button", { name: /^Entrar$/i }).click();
  await expect(page).toHaveURL(/\/$/);
}

test.describe("Instituto Rua do Céu — Layout Bubble e Regras de Negócio", () => {
  test("Redirecionamento para /login, layout idêntico ao Bubble, menu + e integridade visual", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    // 1. Raiz redireciona direto para /login
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByAltText("Logo Instituto Rua do Céu")).toBeVisible();
    await expect(page.getByPlaceholder("E-mail")).toBeVisible();
    await expect(page.getByPlaceholder("Senha")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Entrar$/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Esqueceu a senha\?/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Criar uma conta/i })).toBeVisible();

    // 2. Login e Home com os 6 blocos coloridos 2x3 e BottomNavBar com botão +
    await loginAs(page);
    await expect(page.getByRole("heading", { name: /Olá, Deyse!/i })).toBeVisible();
    await expect(page.getByText("Qual ação quer executar?")).toBeVisible();
    for (const label of ["Crianças", "Voluntários", "Doações", "Eventos", "Despesas", "Relatórios"]) {
      await expect(page.getByRole("link", { name: label })).toBeVisible();
    }

    // FAB + menu_add
    await page.getByRole("button", { name: /Abrir menu adicionar/i }).click();
    await expect(page.getByRole("link", { name: "Adicionar criança" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Adicionar doação" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Adicionar evento" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Adicionar despesa" })).toBeVisible();
    await page.getByRole("button", { name: /Fechar menu adicionar/i }).click();

    // Sem duplicação no nome de Tio Cesinha nem estouro horizontal em 390px
    await page.setViewportSize({ width: 390, height: 844 });
    const check390 = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      imgsOk: Array.from(document.querySelectorAll("img")).every((i) => i.complete && i.naturalWidth > 0),
    }));
    expect(check390.overflow).toBe(false);
    expect(check390.imgsOk).toBe(true);
    expect(errors).toEqual([]);
  });

  test("Voluntários: cadastro 2 etapas, validação, aprovação e bloqueio por certidão vencida", async ({ page }) => {
    await page.goto("/voluntarios/cadastro");
    await page.getByLabel(/Nome completo \*/i).fill("Mariana Souza Teste");
    await page.getByLabel(/^CPF \*/i).fill("999.888.777-66");
    await page.getByLabel(/^Telefone \*/i).fill("(27) 99988-7766");
    await page.getByLabel(/Endereço completo \*/i).fill("Rua das Flores, 10, Serra - ES");
    await page.getByLabel(/E-mail para acesso/i).fill("mariana.teste@exemplo.com");
    await page.getByRole("button", { name: /^Prosseguir$/i }).click();

    await page.getByRole("button", { name: /Usar arquivo de demonstração/i }).click();
    await page.getByRole("button", { name: /Concluir solicitação/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: /Acompanhar status/i }).click();

    await loginAs(page);
    await page.goto("/voluntarios/solicitacoes");
    await expect(page.getByRole("heading", { name: "Mariana Souza Teste" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Aprovar Voluntário/i }).first()).toBeDisabled();

    await page.goto("/voluntarios/certidao");
    await page.getByLabel(/Selecionar voluntário/i).selectOption({
      label: "Mariana Souza Teste — Certidão: Em validação",
    });
    await page.getByRole("button", { name: /^Validar Certidão$/i }).click();
    await expect(page.getByText(/Certidão validada!/i).first()).toBeVisible();

    await page.goto("/voluntarios/solicitacoes");
    await page.getByRole("button", { name: /Aprovar Voluntário/i }).first().click();
    await expect(page.getByText(/aprovado\(a\) e notificado\(a\)/i).first()).toBeVisible();

    await page.goto("/perfil");
    await page.getByLabel("Alternar Perfil Demo").selectOption("vol-lucas");
    await page.goto("/criancas");
    await expect(page.getByText(/Acesso aos dados bloqueado por certidão vencida/i)).toBeVisible();
  });

  test("Crianças e Família: 5 filtros, visitante recorrente, wizard 3 etapas (sem trava de idade) e edição", async ({ page }) => {
    await loginAs(page);
    await page.goto("/criancas");

    // Verifica 5 filtros Bubble
    await expect(page.getByLabel("Nome")).toBeVisible();
    await expect(page.getByLabel("Sexo")).toBeVisible();
    await expect(page.getByLabel("N° do calçado")).toBeVisible();
    await expect(page.getByLabel("Tam. blusa/vestido")).toBeVisible();
    await expect(page.getByLabel("Tam. calça/saia")).toBeVisible();

    // Visitante recorrente -> ficha -> devolução
    await page.getByRole("button", { name: /Visitantes/i }).click();
    await page.getByRole("button", { name: /^Entregar Ficha$/i }).click();
    await page.getByRole("button", { name: /Família Devolveu/i }).first().click();
    await page.getByRole("link", { name: /Conferir Ficha e Cadastrar/i }).first().click();

    // Idade livre sem bloqueio automático 3-12
    await page.getByLabel(/Data de nascimento/i).fill("2010-01-01");
    await expect(page.getByText(/fora da faixa|3 a 12/i)).toHaveCount(0);
    await page.getByLabel(/Data de nascimento/i).fill("2018-04-10");
    await page.getByLabel(/Endereço residencial/i).fill("Rua Vitória, 55, Serra - ES");
    await page.getByLabel(/Nome da escola/i).fill("EMEF Laranjeiras");
    await page.getByRole("button", { name: /^Prosseguir$/i }).click();
    await page.getByRole("button", { name: /^Prosseguir$/i }).click();

    await page.getByLabel("Nome do familiar 1").fill("Carla Costa");
    await page.getByLabel("Telefone do familiar 1").fill("(27) 99111-2233");
    await page.getByRole("button", { name: /Salvar Criança e Familiares/i }).click();
    await page.getByRole("button", { name: /Concluir cadastro/i }).click();
    await page.getByRole("button", { name: /Ir para lista de crianças/i }).click();
    await expect(page.getByText("Pedro Henrique Costa").first()).toBeVisible();
  });

  test("Doações, Estoque, Eventos, Despesas e Relatórios com gráficos e PDF", async ({ page }) => {
    await loginAs(page);

    // Doações: reposição libera fila e baixa estoque na entrega
    await page.goto("/doacoes/nova");
    await page.getByRole("button", { name: /^Prosseguir$/i }).click();
    await page.getByLabel(/^Quantidade/i).fill("3");
    await page.getByRole("button", { name: /^Salvar$/i }).click();
    await page.getByRole("button", { name: /Concluir doação/i }).click();
    await page.getByRole("button", { name: /Ver doações e estoque/i }).click();
    await page.getByRole("button", { name: /Repasses/i }).click();
    await page.getByRole("button", { name: /Confirmar Entrega e Baixar Estoque/i }).first().click();
    await expect(page.getByText(/Entrega confirmada/i).first()).toBeVisible();

    // Eventos: criar, escalar, pauta e encerrar
    await page.goto("/eventos/novo");
    await page.getByLabel(/Nome do evento/i).fill("Sábado Teste Laranjeiras");
    await page.getByRole("button", { name: /Salvar Evento e Escalar Voluntários/i }).click();
    await expect(page.getByText("Certidão vencida", { exact: true })).toBeVisible();
    await page.getByLabel(/Deyse Dias/i).check();
    await page.getByRole("button", { name: /Salvar Escala e Notificar Voluntários/i }).click();
    await page.getByRole("button", { name: /Confirmar Presença/i }).click();
    await page.getByRole("link", { name: /Voltar ao Evento/i }).click();
    await page.getByRole("button", { name: /Marcar como Programado/i }).click();
    await page.getByRole("link", { name: /Pauta \(Chamada\)/i }).click();
    await expect(page.getByLabel("Comportamento Bom para Sofia Souza")).toBeDisabled();
    await page.getByRole("button", { name: /Gravar Pauta e Atualizar Visitantes/i }).click();

    // Despesas: recusa evento de outra frente e aceita válida
    await page.goto("/despesas/nova");
    await page.getByRole("button", { name: /Exibir evento de outra frente/i }).click();
    await page.getByLabel(/Evento vinculado/i).selectOption("evt-004");
    await page.getByLabel(/Descrição da despesa/i).fill("Teste outra frente");
    await page.getByRole("button", { name: /Validar Vínculo e Salvar Despesa/i }).click();
    await expect(page.getByText(/pertence a outra frente/i).first()).toBeVisible();

    await page.getByLabel(/Evento vinculado/i).selectOption("");
    await page.getByLabel(/Descrição da despesa/i).fill("Sucos para sábado");
    await page.getByRole("button", { name: /Validar Vínculo e Salvar Despesa/i }).click();
    await expect(page).toHaveURL(/\/despesas$/);

    // Relatórios: gráficos Bubble + PDF + retorno do contador
    await page.goto("/relatorios");
    await expect(page.getByText("Total de voluntários")).toBeVisible();
    await expect(page.getByText("Total de crianças cadastradas")).toBeVisible();
    await expect(page.getByText("Quantidade mensal de doações")).toBeVisible();
    await expect(page.getByText("Quantidade mensal de eventos")).toBeVisible();
    await expect(page.getByText("Despesas mensais")).toBeVisible();
    await page.getByRole("button", { name: /Gerar Relatório PDF/i }).click();
    await page.getByRole("button", { name: /Enviar ao Contador/i }).click();
    await page.getByRole("button", { name: /Contador Confirmou/i }).click();
    await expect(page.getByText(/Prestação de contas concluída/i).first()).toBeVisible();
  });
});
