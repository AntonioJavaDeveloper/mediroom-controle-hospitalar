# Arquitetura do frontend

## 1. Princípios

- **SPA sem framework:** o navegador executa módulos ES diretamente; não há Virtual DOM nem bundler.
- **Uma responsabilidade por módulo:** roteador, páginas, componentes, API e utilitários ficam separados.
- **O servidor é a fonte da verdade:** o frontend valida para feedback rápido e prevenção de erro, mas as regras críticas (disponibilidade, conflito, desfazer) são validadas no backend.
- **Tokens antes de valores soltos:** cores, foco, superfícies e sombras devem vir de `css/tokens.css`.
- **Acessibilidade por padrão:** foco visível, alvos de toque adequados, texto junto de cor e limpeza de listeners ao desmontar.

## 2. Bootstrap da aplicação

O [`frontend/index.html`](../../frontend/index.html) é o único shell da SPA e carrega, nesta ordem:

1. Bootstrap CSS e Bootstrap Icons (CDN).
2. Nunito Sans (Google Fonts).
3. `css/tokens.css` e `css/app.css` — **sempre depois do Bootstrap**.
4. Bootstrap JS (CDN), que expõe o global `bootstrap`.
5. `dist/roteador.js?v=...` como módulo ES.

O HTML já contém:

- o link “Pular para o conteúdo”;
- `#menu-lateral`, `#barra-superior` e `#conteudo`;
- `#avisos`, o container de toasts/snackbars;
- `#modal-devolucao`, o modal compartilhado de devolução.

O [`roteador.ts`](../../frontend/src/roteador.ts) chama `montarLayout()` uma única vez, registra o listener de `hashchange` e renderiza a rota atual.

## 3. Ciclo de vida das telas

Toda página exporta:

```ts
export function montar(container: HTMLElement): void;
export function desmontar(): void;
```

Fluxo de troca de rota:

```text
hashchange
  → rotaAtual.desmontar()
  → limpa #conteudo
  → nova rota.montar(#conteudo)
  → marca item do menu (aria-current)
  → atualiza document.title
  → scrollTo(0, 0)
  → animação de fade
```

Regras:

- `montar()` pode criar listeners nos próprios elementos da tela; quando o roteador remove esses elementos do DOM, os listeners morrem com eles.
- `desmontar()` **precisa** limpar o que sobrevive ao DOM: `setInterval`, `setTimeout`, listeners em `document`/`window` e inscrições em eventos globais.
- Requisições assíncronas usam uma variável de geração (`geracao`) para descartar respostas antigas quando o usuário troca de tela ou filtro.

### Rotas atuais

| Hash | Página | Título |
|---|---|---|
| `#/painel` (padrão) | Painel de recursos | Painel · MediRoom |
| `#/movimentacoes` | Movimentações | Movimentações · MediRoom |
| `#/cadastro` | Cadastrar ativo | Cadastrar ativo · MediRoom |
| `#/responsaveis` | Responsáveis | Responsáveis · MediRoom |

Hash vazio ou desconhecido volta para `#/painel` sem criar histórico. O link “Pular para o conteúdo” (`#conteudo`) não é tratado como troca de rota.

O ponto de verificação de login é [`garantirAcesso()`](../../frontend/src/roteador.ts): sem sessão em `localStorage` (`mediroom.usuario`, ver [`sessao.ts`](../../frontend/src/util/sessao.ts)), a SPA redireciona para `login.html` antes de montar menu ou conteúdo. O login é uma página separada; o `Sair` do layout é o único caminho de volta para ela.

## 4. Páginas

| Página | Responsabilidades principais |
|---|---|
| [`painel.ts`](../../frontend/src/paginas/painel.ts) | KPIs, filtros por tipo/status, ordenação, busca, cards de recurso, paginação (9), atividade recente, polling de 15s, atalho `/`, destaque do card movimentado |
| [`historico.ts`](../../frontend/src/paginas/historico.ts) | Abas Ativas/Concluídas/Todas, busca, período, tipo, limpar filtros, exportação CSV, tabela, paginação (10), ação Devolver |
| [`cadastro.ts`](../../frontend/src/paginas/cadastro.ts) | Tipo do ativo, nome, patrimônio com prefixo `PAT-SC-`/`PAT-EQ-`, pré-visualização e confirmação |
| [`responsaveis.ts`](../../frontend/src/paginas/responsaveis.ts) | Cadastro de responsável, validação de credenciais duplicadas, busca, listagem e paginação (4) |

Os arquivos `*-html.ts` exportam apenas os templates HTML das páginas. A lógica e os listeners ficam no `.ts` correspondente.

### Painel: estado e polling

- `listarRecursos()` e `listarReservas()` são chamados em paralelo.
- O polling roda a cada **15 segundos** (`POLLING_INTERVAL_MS`).
- O polling para quando a aba fica oculta (`visibilitychange`) e volta imediatamente ao retornar.
- Uma movimentação feita na própria sessão dispara `avisarMovimentacao`, que recarrega a tela e destaca o recurso afetado.
- A busca da barra superior é exclusiva do painel. Nas demais telas, o campo é ocultado pelo roteador para não sugerir uma ação sem efeito.

### Histórico

- A aba “Ativas” mostra reservas sem `data_devolucao`; “Concluídas” mostra as devolvidas.
- O CSV é gerado no cliente e baixado via `Blob` + `URL.createObjectURL`; o `revokeObjectURL` é agendado.
- O botão “Devolver” abre o mesmo modal de devolução usado pelo painel.

### Cadastro

- O tipo é escolhido em cards (`sala`/`equipamento`) e altera o prefixo do patrimônio.
- O patrimônio é validado no cliente com `PAT-SC-` ou `PAT-EQ-` + até 10 caracteres alfanuméricos.
- A pré-visualização usa o mesmo vocabulário visual do card de recurso.
- A confirmação passa pelo modal central [`confirmacao.ts`](../../frontend/src/componentes/confirmacao.ts).

### Responsáveis

- O botão de cadastro valida nome, credenciais e setor.
- Antes de cadastrar, `buscarResponsavelPorCredenciais()` verifica duplicidade; 404 significa “credenciais livres”.
- A lista tem busca e paginação local após carregar todos os responsáveis.

## 5. Componentes compartilhados

| Componente | Papel |
|---|---|
| [`layout.ts`](../../frontend/src/componentes/layout.ts) | Monta menu lateral, marca, bloco de local, usuário, busca superior, selo de conexão e botão “Nova retirada” |
| [`card-recurso.ts`](../../frontend/src/componentes/card-recurso.ts) | Cria o card de sala/equipamento com estado, responsável, procedimento, tempo de uso e ação |
| [`gaveta-retirada.ts`](../../frontend/src/componentes/gaveta-retirada.ts) | Markup do offcanvas de retirada, incluindo a área de conflito |
| [`retirada.ts`](../../frontend/src/componentes/retirada.ts) | Abre a gaveta, valida campos, envia a retirada, trata erros e troca de recurso |
| [`conflito.ts`](../../frontend/src/componentes/conflito.ts) | Mostra quem está com o recurso, alternativas e ações de conflito (409) |
| [`devolucao.ts`](../../frontend/src/componentes/devolucao.ts) | Abre o modal de devolução, executa o PATCH, mostra o snackbar com Desfazer e executa o DELETE de desfazer |
| [`confirmacao.ts`](../../frontend/src/componentes/confirmacao.ts) | Modal central de confirmação com foco preso e etapas de sucesso/erro |
| [`html-confirmacao.ts`](../../frontend/src/componentes/html-confirmacao.ts) | Injeta o markup do modal de confirmação quando necessário |
| [`aviso.ts`](../../frontend/src/util/aviso.ts) | Cria toasts e snackbars; suporta título, detalhe, duração, ação e fechamento |

## 6. Camada de dados

[`api/api.ts`](../../frontend/src/api/api.ts) centraliza as chamadas REST e a conversão dos dados do backend para os tipos do frontend.

### Contrato do backend

- Respostas de item: `{ data: ... }`.
- Respostas de coleção: `{ data: [...], _meta: { paginacao: { totalItens } } }`.
- O backend usa `camelCase` e UUIDs; o frontend expõe `Recurso`, `Responsavel` e `Reserva` em [`tipos.ts`](../../frontend/src/tipos.ts).
- `Reserva.id` é o UUID da reserva; `recurso_id` e `responsavel_id` também são UUIDs.
- O backend só devolve o UUID do responsável. O frontend resolve `responsavel` e `setor` cruzando com `listarResponsaveis()`.

### Funções expostas

| Função | Uso |
|---|---|
| `listarRecursos()` | GET paginado de `/recursos-hospitalares` |
| `listarReservas()` | GET paginado de `/reservas` + resolução dos responsáveis |
| `registrarRetirada(dados)` | POST `/reservas`; em 409 tenta buscar a reserva ativa para a tela de conflito |
| `registrarDevolucao(id)` | PATCH `/reservas/:uuid/devolucao` |
| `desfazerDevolucao(id)` | DELETE `/reservas/:uuid/devolucao` |
| `cadastrarRecurso(dados)` | POST `/recursos-hospitalares` |
| `listarResponsaveis()` | GET paginado de `/responsaveis` |
| `cadastrarResponsavel(dados)` | POST `/responsaveis` |
| `buscarResponsavelPorCredenciais(credenciais)` | GET `/responsaveis/credenciais`; 404 vira `null` |

`listarTudo()` percorre as páginas de 100 em 100 até esgotar `totalItens`.

As requisições usam `cache: 'no-store'` para que listas operacionais (recursos, reservas e responsáveis) não sejam reaproveitadas do cache do navegador.

### Erros

[`ErroApi`](../../frontend/src/api/erros.ts) carrega `status` e `dados`:

| Status | Significado no frontend |
|---|---|
| `0` | Sem conexão com o servidor |
| `404` | Recurso não encontrado |
| `409` | Conflito: recurso indisponível, reserva já existente ou desfazer recusado |
| `422` | Regra de domínio violada (prazo, reserva já devolvida etc.) |
| `5xx` | Falha inesperada do servidor |

O selo do topo ([`conexao.ts`](../../frontend/src/util/conexao.ts)) só mostra “Reconectando...” após **duas falhas seguidas**, para não piscar por uma oscilação isolada. O estado fica em `sessionStorage`.

## 7. Estado e eventos

- **Estado local:** cada página/componente mantém variáveis de módulo; não há store global.
- **Geração de requisição:** evita que uma resposta antiga sobrescreva a tela atual.
- **`avisarMovimentacao` / `aoMovimentar`:** evento em `document` para avisar painel e histórico que uma retirada/devolução/desfazer aconteceu.
- **`sessionStorage`:** usado apenas para o estado do selo de conexão.
- **Snackbar:** o `avisar()` retorna o controle internamente; a ação “Desfazer” executa uma função assíncrona, pausa o tempo no hover/foco e fecha o toast ao terminar.

## 8. TypeScript e build

Configuração em [`tsconfig.frontend.json`](../../tsconfig.frontend.json):

- `rootDir: frontend/src`, `outDir: frontend/dist`;
- `module: esnext`, `target: es2025`;
- `strict`, `noUnusedLocals`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`;
- `verbatimModuleSyntax`, `isolatedModules`;
- tipos globais de Bootstrap (`types: ["bootstrap"]`);
- imports relativos com `.js` no final.

O build é apenas `tsc`; não há minificação, bundling ou transpile de CSS.

## 9. Receitas

### Adicionar uma tela

1. Crie `src/paginas/minha-tela.ts` exportando `montar` e `desmontar`.
2. Se necessário, crie `minha-tela-html.ts` com o template.
3. Registre a rota em `ROTAS` no [`roteador.ts`](../../frontend/src/roteador.ts).
4. Adicione o item no menu em [`layout.ts`](../../frontend/src/componentes/layout.ts), se a tela for navegável.
5. Garanta que `desmontar()` limpe intervalos, timeouts e listeners globais.

### Adicionar uma chamada de API

1. Declare o tipo bruto do backend e o tipo de domínio em [`tipos.ts`](../../frontend/src/tipos.ts), se necessário.
2. Adicione a função em [`api.ts`](../../frontend/src/api/api.ts), usando `requisitar()`.
3. Trate `ErroApi` na página/componente com mensagem adequada ao usuário.
4. Não espalhe `fetch` pelas páginas.

### Adicionar um aviso com ação

```ts
avisar('Recurso atualizado.', 'sucesso', {
  titulo: 'Tudo certo',
  duracao: 8000,
  acao: {
    rotulo: 'Desfazer',
    executar: async () => {
      await api.desfazerAlgo();
    },
  },
});
```

## 10. Limitações e pontos de atenção

- **Login:** `login.html` + `src/paginas/login.ts` (design 01). Identifica o responsável pela matrícula via `buscarResponsavelPorCredenciais()` e salva a sessão; a senha não é validada.
- **Sessão:** fica em `localStorage`; `garantirAcesso()` e `montarLayout()` redirecionam para o login quando não há sessão, e só o botão **Sair** a encerra.
- **Login em modo demonstração:** [`autenticacao.ts`](../../frontend/src/util/autenticacao.ts) valida matrículas fixas (`12345`, `67890`, `54321`) sem senha. O restante dos dados (recursos, reservas e responsáveis) continua vindo do backend por `api.ts`.
- **Busca global:** a busca da barra superior é exclusiva do painel; nas demais telas ela é ocultada.
- **CDN:** Bootstrap, Bootstrap Icons e Nunito Sans dependem de rede. Em ambiente hospitalar sem internet, é preciso hospedar esses assets localmente.
- **Tipo do recurso:** `tipoDoRecurso()` decide sala/equipamento pelo prefixo do patrimônio (`PAT-SC-`). Um recurso com nome de sala e patrimônio fora desse padrão é tratado como equipamento.
- **Auditoria:** o desfazer limpa `data_devolucao` da mesma reserva; não existe tabela de eventos para registrar “devolução desfeita”.
- **Sem testes automatizados de UI:** a validação atual é manual (ver [fluxos-e-qa.md](./fluxos-e-qa.md)).
