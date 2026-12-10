# Frontend do MediRoom

Documentação de referência do frontend: arquitetura, design system, fluxos de tela e checklist de qualidade.

O MediRoom é uma SPA de controle de recursos hospitalares. O frontend é feito em TypeScript puro, sem framework, e consome a API configurada em `MEDIROOM_API_URL` (com padrão local em `http://localhost:3001`).

## Stack

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript (ES2025, `strict`) |
| Módulos | ES Modules nativos no navegador |
| Build | `tsc` compilando `frontend/src` para `frontend/dist` |
| UI base | Bootstrap 5.3.3 via CDN |
| Ícones | Bootstrap Icons 1.11.3 via CDN |
| Fonte | Nunito Sans (Google Fonts) |
| Estilos | CSS próprio em `tokens.css` + `app.css` |
| API | REST/JSON; URL gerada em `frontend/config.js` |
| Servidor estático | VS Code Live Server (ou qualquer servidor HTTP) |

Não há bundler, roteador de terceiros, React/Vue ou etapa de build de CSS. O navegador carrega `dist/roteador.js` diretamente.

## Início rápido

Pré-requisitos: Node.js, npm e a API rodando.

```bash
# na raiz do repositório
npm install

# compila o TypeScript do frontend em modo watch
npm run dev:frontend
```

Em outro terminal, suba a API (Docker Compose ou processo local, conforme o ambiente) e sirva a pasta `frontend/` com um servidor HTTP. O endereço usado no desenvolvimento é:

```text
http://127.0.0.1:5500/frontend/index.html#/painel
```

> Não abra `frontend/index.html` direto com `file://`: os imports ES Modules e o `fetch` da API não funcionam nesse modo.

### Pontos importantes

- `frontend/dist/` é **gerado** e está no `.gitignore`. Nunca edite arquivos em `dist/`.
- O `index.html` carrega `dist/roteador.js?v=20261209`. Ao publicar uma mudança que exija invalidar cache, atualize o valor de `v`.
- A URL da API vem de `window.MEDIROOM_CONFIG.apiUrl`, gerada em `frontend/config.js` a partir de `MEDIROOM_API_URL`. O fallback local é `http://localhost:3001`.
- O usuário exibido na barra lateral vem da sessão salva no login (`mediroom.usuario` no `localStorage`).

## Estrutura

```text
frontend/
├── index.html                 # shell da SPA
├── login.html                 # tela de login (design 01)
├── css/
│   ├── tokens.css             # primitivos + camada semântica + ponte Bootstrap
│   └── app.css                # layout, páginas, componentes e estados
├── src/
│   ├── roteador.ts            # bootstrap da SPA e troca de rotas
│   ├── tipos.ts               # contratos do domínio no frontend
│   ├── api/
│   │   ├── api.ts             # chamadas REST e mapeamento dos dados
│   │   ├── config.ts          # URL da API e usuário atual
│   │   └── erros.ts           # ErroApi (status + mensagem)
│   ├── componentes/
│   │   ├── layout.ts          # menu lateral e barra superior
│   │   ├── card-recurso.ts    # card de sala/equipamento
│   │   ├── gaveta-retirada.ts # markup da gaveta de retirada
│   │   ├── retirada.ts        # lógica da gaveta de retirada
│   │   ├── conflito.ts        # bloqueio/tratamento de conflito
│   │   ├── devolucao.ts       # modal de devolução + desfazer
│   │   ├── confirmacao.ts     # modal central de confirmação
│   │   └── html-confirmacao.ts# markup do modal de confirmação
│   ├── paginas/
│   │   ├── painel.ts / painel-html.ts
│   │   ├── historico.ts / historico-html.ts
│   │   ├── cadastro.ts / cadastro-html.ts
│   │   ├── responsaveis.ts / responsaveis-html.ts
│   │   └── login.ts
│   └── util/
│       ├── aviso.ts           # toasts e snackbar com ação
│       ├── conexao.ts         # selo "Ao vivo"/"Reconectando..."
│       ├── dom.ts             # pegar() e escapar()
│       ├── eventos.ts         # evento global de movimentação
│       └── formatar.ts        # datas, horas, duração e iniciais
└── dist/                      # saída do tsc (ignorada pelo Git)
```

## Onde mexer para cada tarefa

| Objetivo | Arquivo/área |
|---|---|
| Trocar cor, raio, sombra ou fonte | [`tokens.css`](../../frontend/css/tokens.css) |
| Ajustar layout/componente visual | [`app.css`](../../frontend/css/app.css) |
| Adicionar uma tela | `src/paginas/` + registro em [`roteador.ts`](../../frontend/src/roteador.ts) |
| Alterar o card de recurso | [`card-recurso.ts`](../../frontend/src/componentes/card-recurso.ts) e CSS `.mr-recurso-card` |
| Alterar retirada | [`retirada.ts`](../../frontend/src/componentes/retirada.ts) |
| Alterar devolução/desfazer | [`devolucao.ts`](../../frontend/src/componentes/devolucao.ts) |
| Alterar avisos/toasts | [`aviso.ts`](../../frontend/src/util/aviso.ts) e CSS `.mr-toast` |
| Adicionar chamada de API | [`api.ts`](../../frontend/src/api/api.ts) |
| Alterar o menu/topo | [`layout.ts`](../../frontend/src/componentes/layout.ts) |

## Documentos

- [Arquitetura](./arquitetura.md): SPA, rotas, camada de dados, estado e eventos.
- [Design system e acessibilidade](./design-system.md): tokens, componentes, estados e regras WCAG.
- [Fluxos, API e QA](./fluxos-e-qa.md): telas, endpoints, fluxo de desfazer e checklist manual.

## Convenções rápidas

- TypeScript estrito; imports relativos **com `.js` no final** (`import { pegar } from './util/dom.js'`).
- Não use alias `@/` no frontend: o navegador não resolve esse atalho sem bundler.
- Prefira os tokens CSS a valores hex/rgba soltos.
- Componentes devem ser acessíveis por teclado, com foco visível e texto que não dependa só de cor.
- Toda tela exporta `montar(container)` e `desmontar()`. Se a tela criar `setInterval`, `setTimeout`, listeners globais ou inscrições, `desmontar()` deve limpar tudo.
- A lógica de negócio fica no backend. O frontend valida para dar feedback rápido, mas não substitui a validação do servidor.
