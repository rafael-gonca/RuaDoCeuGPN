# Instituto Rua do Céu – Sistema orientado a processos de negócio

Trabalho em grupo da disciplina **Gerência de Processos de Negócio** (Bacharelado em Sistemas de Informação, Ifes – Campus Serra).

## Repositório

- GitHub: <https://github.com/rafael-gonca/RuaDoCeuGPN>
- Protótipo de interfaces (app publicado): <https://instituto-rua-do-ceu.vercel.app>

## Integrantes

| Integrante | Processos |
|---|---|
| Gabriela Prajo Beretta | A – Pessoas (P01, P02) |
| Izabelly Cristine Glassiner Coutinho | B – Eventos (P03, P04) |
| Rafael de Jesus Gonçalves | C – Recursos (P05, P06) |

## Conteúdo da entrega

```
README.md
relatorio/
  Relatório - GPN - Rua do Céu.pdf      Relatório completo
apresentacao/
  Apresentação - GPN - Rua do Céu.pdf   Slides da apresentação (PDF)
  Apresentação - GPN - Rua do Céu.pptx  Slides em formato editável
processos/
  P00/  P00_colaboracao.*               Colaboração geral (Instituto + 5 participantes externos)
  P01/  P01_voluntariado.*              Voluntariado e certidão criminal
  P02/  P02_cadastro_crianca.*          Cadastro de criança e família
  P03/  P03_planejamento_evento.*       Planejamento de evento e escalação
  P04/  P04_chamada.*                   Chamada e comportamento no evento
  P05/  P05_doacoes_repasse.*           Doações e repasse
  P06/  P06_despesas_prestacao.*        Despesas e prestação de contas
implementacao/                          Código-fonte do protótipo (Next.js), com README próprio
```

Cada pasta de processo tem o diagrama em quatro arquivos: `.bpmn` (BPMN 2.0 XML, editável), `.pdf`, `.png` e `.svg`.

## Como abrir os modelos BPMN

1. Acesse <https://demo.bpmn.io> e clique em **Open** (ou arraste o arquivo `.bpmn` para a página).
2. Os arquivos também abrem no Camunda Modeler.

## Implementação

O protótipo é uma aplicação web *mobile-first* que implementa as 20 telas descritas na seção 6 do relatório e está publicada em <https://instituto-rua-do-ceu.vercel.app>. O código-fonte está na pasta `implementacao/`, que tem um README próprio com mais detalhes. Os dados são fictícios e ficam salvos no próprio navegador (`localStorage`), sem servidor.

| Módulo | Rotas principais | Processos |
|---|---|---|
| Acesso e perfil | `/login`, `/recuperar-senha`, `/perfil` | P01 |
| Voluntários e certidões | `/voluntarios`, `/voluntarios/cadastro`, `/voluntarios/solicitacoes`, `/voluntarios/certidao` | P01 |
| Crianças e famílias | `/criancas`, `/criancas/cadastro` | P02 |
| Eventos, escala e chamada | `/eventos`, `/eventos/novo`, `/eventos/[id]`, `/eventos/[id]/escala`, `/eventos/[id]/pauta` | P03, P04 |
| Doações, estoque e repasse | `/doacoes`, `/doacoes/nova`, `/doacoes/repasse` | P05 |
| Despesas e relatórios | `/despesas`, `/despesas/nova`, `/relatorios` | P06 |
| Notificações | `/notificacoes` | P01, P03 |

**Tecnologias:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, jsPDF para os relatórios em PDF e Playwright para os testes de ponta a ponta.

### Perfis de demonstração

Não é preciso criar conta: na tela de login, abra **Perfis de demonstração** e clique em **Entrar** no perfil desejado. Para entrar digitando, use o e-mail abaixo e a senha `123456`.

| Perfil | E-mail |
|---|---|
| Coordenação geral (Tio Cesinha) | `coord@ruadoceu.org.br` |
| Líder de frente (Deyse Dias, Laranjeiras) | `deyse@ruadoceu.org.br` |
| Líder de frente (Marcos Paulo, Carapina) | `marcos@ruadoceu.org.br` |
| Voluntária ativa (Ana Clara) | `ana@ruadoceu.org.br` |
| Voluntário com certidão a vencer (Bruno Santana) | `bruno@ruadoceu.org.br` |
| Voluntário bloqueado por certidão vencida (Lucas Rocha) | `lucas@ruadoceu.org.br` |
| Candidato aguardando aprovação (João Pedro) | `joao@email.com` |

### Execução local

```bash
cd implementacao
npm install
npm run dev          
npx playwright test  
```
