# Instituto Rua do Céu — Sistema de Gestão de Frentes e Voluntariado

Aplicação mobile-first desenvolvida para apoiar as frentes do **Instituto Rua do Céu** no Espírito Santo, reunindo cadastro de crianças e familiares, gestão de voluntários e certidões criminais, eventos com pauta e galeria de imagens, controle de doações e estoque, despesas e relatórios financeiros com gráficos e exportação em PDF.

## Principais Módulos

- **Autenticação e Perfil (`/login`, `/recuperar-senha`, `/alterar-senha`, `/perfil`)**: Login por e-mail e senha, recuperação/alteração de senha, grade semanal de disponibilidade do voluntário e controle de acesso por perfil e validade da certidão criminal.
- **Crianças e Famílias (`/criancas`)**: Busca com 5 filtros (nome, sexo, número do calçado, tamanho blusa/vestido e tamanho calça/saia), acompanhamento de visitantes recorrentes e fichas em papel, cadastro guiado em 3 etapas, edição e gestão de familiares vinculados.
- **Voluntários e Certidões (`/voluntarios`)**: Solicitação em 2 etapas com grade de disponibilidade semanal (Segunda–Domingo), aprovação de solicitações por líderes e controle de certidões negativas criminais (validade de 90 dias).
- **Doações, Estoque e Repasses (`/doacoes`)**: Controle agregado de estoque em tempo real por item e categoria (`Alimento`, `Vestuário`, `Dinheiro`, `Produto de limpeza`, `Higiene pessoal`, `Brinquedo`, `Outros`), registro sem identificação pessoal do doador, fila de espera FIFO e confirmação de entrega.
- **Eventos, Pauta e Imagens (`/eventos`)**: Criação e edição de eventos semanais e especiais, escalação de voluntários com verificação de certidão, chamada (pauta) com registro de comportamento/visitantes e galeria de fotos do evento.
- **Despesas e Relatórios (`/despesas`, `/relatorios`)**: Lançamento e edição de despesas com validação de frente e evento, filtros por ano e frente, gráficos mensais e por categoria, exportação em PDF e acompanhamento do ciclo de prestação de contas.

## Tecnologias Utilizadas

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Estilização**: Tailwind CSS v4 + fonte `Inter` + ícones `lucide-react`
- **Relatórios PDF**: `jspdf` + `jspdf-autotable`
- **Testes E2E**: Playwright (`@playwright/test`)

## Execução Local

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Contas de Demonstração (Senha padrão: `123456`)

| Perfil | E-mail | Escopo |
|---|---|---|
| Coordenação geral (Tio Cesinha) | `coord@ruadoceu.org.br` | Visão consolidada de todas as frentes |
| Líder de frente (Deyse Dias · Laranjeiras) | `deyse@ruadoceu.org.br` | Aprovações, eventos, repasses e relatórios |
| Líder de frente (Marcos Paulo · Carapina) | `marcos@ruadoceu.org.br` | Isolamento por frente (Carapina) |
| Voluntária ativa (Ana Clara · Laranjeiras) | `ana@ruadoceu.org.br` | Chamada, cadastros, doações e despesas |
| Voluntário com alerta (Bruno Santana) | `bruno@ruadoceu.org.br` | Alerta preventivo de vencimento da certidão |
| Voluntário bloqueado (Lucas Rocha) | `lucas@ruadoceu.org.br` | Acesso bloqueado por certidão vencida |
| Candidato em espera (João Pedro) | `joao@email.com` | Solicitação aguardando aprovação do líder |

> Todos os dados iniciais são fictícios para fins de demonstração e persistidos localmente no navegador (`localStorage`).

## Scripts Disponíveis

```bash
npm run lint
npm run build
npx playwright test
```
