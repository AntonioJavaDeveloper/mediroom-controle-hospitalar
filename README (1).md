# MediRoom — Controle Hospitalar

Sistema web para gerenciamento de recursos hospitalares, como equipamentos e salas, com controle de disponibilidade, retirada, devolução e histórico de utilização.

![TypeScript](https://img.shields.io/badge/TypeScript-6-blue) ![Node.js](https://img.shields.io/badge/Node.js-22-green) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue) ![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)

> O backend possui API e persistência em PostgreSQL. O frontend funciona atualmente com dados simulados. A integração entre as duas partes ainda requer ajustes.

## Sumário

- [Visão geral](#1-visão-geral)
- [Backend](#2-backend)
- [Frontend](#3-frontend)
- [Integração](#4-integração-entre-frontend-e-backend)
- [Instalação e execução](#5-instalação-e-execução)
- [Testes e qualidade](#6-testes-e-qualidade)


## 1. Visão geral

O MediRoom busca centralizar o controle dos recursos utilizados por profissionais hospitalares. Em vez de depender de registros dispersos, a proposta é permitir a consulta de disponibilidade e a identificação do responsável por cada retirada.

Exemplo: um profissional precisa de uma bomba de infusão. Ele consulta o painel, seleciona um recurso disponível, informa o responsável e o procedimento e registra a retirada. Ao finalizar o uso, registra a devolução. O histórico permite consultar essas movimentações posteriormente.

### Arquitetura geral

```mermaid
flowchart LR
    U[Profissional] --> F[Frontend: HTML, CSS e TypeScript]
    F --> A[Camada de acesso a dados]
    A -->|Modo atual| M[Mock em memória]
    A -.->|Integração a concluir| B[Backend: API Express]
    B --> P[(PostgreSQL)]
```

### Estrutura do repositório

```text
mediroom-controle-hospitalar/
├── backend/
│   ├── src/                 # API e regras de negócio
│   ├── requisicoes/         # Exemplos HTTP
│   └── testes/              # Testes unitários e de integração
├── frontend/
│   ├── src/                 # Código TypeScript da interface
│   ├── css/                 # Estilos e tokens visuais
│   ├── index.html           # Painel de recursos
│   ├── historico.html       # Histórico
│   ├── cadastro.html        # Estrutura de página de cadastro
│   └── login.html           # Estrutura de página de login
├── documentacao/
├── .devcontainer/           # Ambiente de desenvolvimento
├── .env.example             # Modelo de configuração
├── docker-compose.yml       # Serviços de infraestrutura
├── package.json             # Dependências e comandos
└── tsconfig.frontend.json   # Compilação do frontend
```

## 2. Backend

O backend é a parte responsável por receber requisições, validar informações, aplicar as regras de negócio e armazenar os dados. Ele não desenha a interface: fornece respostas JSON para os consumidores da API.

### 2.1 Tecnologias

| Tecnologia | Responsabilidade |
|---|---|
| Node.js | Executar a aplicação no servidor |
| TypeScript | Tipagem estática e organização do código |
| Express | Rotas e processamento HTTP |
| PostgreSQL | Armazenamento relacional |
| pg | Conexão e consultas SQL |
| dotenv | Leitura das variáveis de ambiente |
| Vitest e Supertest | Testes de código e API |

### 2.2 Organização em camadas

Cada módulo segue uma separação de responsabilidades inspirada em arquitetura em camadas e conceitos de domínio (DDD).

| Camada | O que faz | Exemplo no projeto |
|---|---|---|
| Apresentação | Recebe HTTP, extrai dados e formata respostas | `reservas-manipulador.ts` |
| Aplicação | Coordena uma operação do sistema | `cadastrar-reserva.ts` |
| Domínio | Define entidades, validações e regras | `reserva.ts` |
| Infraestrutura | Implementa acesso ao PostgreSQL e transações | `reservas-postgres.ts` |

```mermaid
flowchart TD
    H[Requisição HTTP] --> R[Rotas Express]
    R --> M[Manipulador]
    M --> C[Controlador]
    C --> A[Caso de uso]
    A --> D[Domínio e validações]
    A --> I[Repositórios e transações]
    I --> P[(PostgreSQL)]
```

**Conceitos importantes:** DTOs definem o formato dos dados transferidos entre camadas; agregados concentram estado e comportamento do domínio; repositórios abstraem a persistência; mapeadores convertem dados e erros; a unidade de trabalho reúne operações que precisam compartilhar uma transação.

### 2.3 Arquivos de inicialização

| Arquivo em `backend/src/` | Função |
|---|---|
| `index.ts` | Carrega configuração, cria a aplicação e inicia o servidor |
| `app.ts` | Instancia dependências, registra módulos, rotas e tratamento de erros |
| `bootstrap.ts` | Verifica a conexão com `SELECT 1` antes de iniciar a escuta HTTP |
| `banco-de-dados/fonte-de-dados-pg.ts` | Configura a conexão PostgreSQL |
| `compartilhado/` | Recursos comuns, paginação, erros e transações |
| `modulos/` | Implementações de recursos, responsáveis e reservas |

### 2.4 Módulos de negócio

**Recursos hospitalares (`recursos-hospitalares/`)**: cadastro, consulta por UUID ou patrimônio, listagem, atualização, exclusão e alteração de disponibilidade. O nome é obrigatório e limitado a 50 caracteres; o patrimônio é único; a disponibilidade é booleana.

**Responsáveis (`responsaveis/`)**: cadastro e manutenção de profissionais identificados por nome, credenciais e setor. A consulta por credenciais permite localizar um registro, mas não constitui autenticação de usuário.

**Reservas (`reservas/`)**: registra a retirada de um recurso por um responsável, associa o procedimento, consulta movimentações e registra a devolução. Uma reserva ativa tem data de devolução nula.

### 2.5 Fluxo de retirada e devolução

Na retirada, `CadastrarReserva` utiliza uma transação para localizar o recurso e o responsável, verificar disponibilidade, salvar a reserva e marcar o recurso como indisponível. Na devolução, `RegistrarDevolucaoReserva` verifica se a reserva está ativa, registra a data atual e torna o recurso disponível novamente.

```mermaid
flowchart TD
    A[Solicitar retirada] --> B{Recurso disponível?}
    B -->|Não| C[Rejeitar operação]
    B -->|Sim| D[Registrar reserva ativa]
    D --> E[Marcar indisponível]
    E --> F[Registrar devolução]
    F --> G[Preencher data de devolução]
    G --> H[Marcar disponível]
```

O arquivo `transacao-pg.ts` executa `BEGIN`, `COMMIT` e, em caso de erro, `ROLLBACK`. Isso evita que uma falha deixe apenas parte da operação gravada. O índice único parcial no banco também impede duas reservas ativas para o mesmo recurso.

### 2.6 Banco de dados

A migration `backend/src/banco-de-dados/migrations/001-criar-estrutura-inicial.sql` define três tabelas.

```mermaid
erDiagram
    recursos_hospitalares ||--o{ reservas : possui
    responsavel ||--o{ reservas : realiza
    recursos_hospitalares {
        int id PK
        uuid uuid UK
        varchar nome
        varchar patrimonio UK
        boolean disponivel
    }
    responsavel {
        int id PK
        uuid uuid UK
        varchar nome
        varchar credenciais UK
        varchar setor
    }
    reservas {
        int id PK
        uuid uuid UK
        int recurso_id FK
        int responsavel_id FK
        varchar procedimento
        timestamptz data_retirada
        timestamptz data_devolucao
    }
```

O ID numérico é utilizado internamente nas relações; o UUID identifica os registros na API. As chaves estrangeiras garantem a associação com recursos e responsáveis existentes. A data de devolução não pode anteceder a retirada. Não há coluna específica para tipo de recurso ou observação nessa migration.

### 2.7 API REST

A API disponibiliza 17 operações de negócio e uma rota inicial. Os caminhos abaixo são os registrados em `app.ts` e nos arquivos de rotas, sem prefixo `/api`.

| Método | Rota | Finalidade |
|---|---|---|
| GET | `/` | Verificar resposta da API |
| POST | `/recursos-hospitalares` | Cadastrar recurso |
| GET | `/recursos-hospitalares` | Listar recursos |
| GET | `/recursos-hospitalares/patrimonio/:patrimonio` | Consultar por patrimônio |
| GET | `/recursos-hospitalares/:uuid` | Consultar por UUID |
| PATCH | `/recursos-hospitalares/:uuid` | Atualizar recurso |
| PATCH | `/recursos-hospitalares/:uuid/disponibilidade` | Alterar disponibilidade |
| DELETE | `/recursos-hospitalares/:uuid` | Excluir recurso |
| POST | `/responsaveis` | Cadastrar responsável |
| GET | `/responsaveis` | Listar responsáveis |
| GET | `/responsaveis/credenciais?credenciais=RESP0001` | Consultar credenciais |
| GET | `/responsaveis/:uuid` | Consultar responsável |
| PATCH | `/responsaveis/:uuid` | Atualizar responsável |
| DELETE | `/responsaveis/:uuid` | Excluir responsável |
| POST | `/reservas` | Registrar retirada |
| GET | `/reservas` | Listar reservas |
| GET | `/reservas/:uuid` | Consultar reserva |
| PATCH | `/reservas/:uuid/devolucao` | Registrar devolução |

Listagens aceitam `pagina` e `limite`, por exemplo `GET /reservas?pagina=1&limite=10`. As coleções retornam `data` e `_meta` com paginação e links; não são arrays diretamente.

### 2.8 Exemplo prático de utilização da API

Com o servidor na porta 3000, envie as requisições abaixo usando um cliente HTTP. Os valores são fictícios.

**1. Cadastrar recurso** — `POST /recursos-hospitalares`

```json
{"nome":"Bomba de infusão","patrimonio":"MED-TESTE-002","disponivel":true}
```

**2. Cadastrar responsável** — `POST /responsaveis`

```json
{"nome":"Ana Oliveira","credenciais":"RESP0001","setor":"UTI"}
```

**3. Registrar retirada** — `POST /reservas`

```json
{"recursoUuid":"UUID_DO_RECURSO","responsavelUuid":"UUID_DO_RESPONSAVEL","procedimento":"Infusão"}
```

Substitua os marcadores pelos UUIDs efetivamente retornados nos cadastros. Envie `Content-Type: application/json` nas requisições com corpo JSON.

**4. Registrar devolução** — `PATCH /reservas/UUID_DA_RESERVA/devolucao` (sem corpo).

**5. Consultar histórico** — `GET /reservas?pagina=1&limite=10`.

Os arquivos em [`backend/requisicoes/`](backend/requisicoes/) contêm mais exemplos para execução manual.

### 2.9 Tratamento de erros

O manipulador global recebe erros HTTP e os mapeadores convertem erros de domínio em respostas apropriadas. Exemplos: 400 para parâmetros inválidos ou ausentes, 404 para registro não encontrado, 409 para conflito de reserva ou indisponibilidade e 422 para reserva inválida (inclusive devolução repetida no backend). Erros inesperados são tratados centralmente.

## 3. Frontend

O frontend é a parte visual utilizada pelo profissional. Ele apresenta informações, recebe interações, chama a camada de dados e atualiza os elementos da página.

### 3.1 Tecnologias

| Tecnologia | Responsabilidade |
|---|---|
| HTML5 | Estrutura das telas |
| CSS3 | Aparência, layout e estilos |
| Bootstrap 5.3.3 | Componentes de interface |
| Bootstrap Icons 1.11.3 | Ícones |
| TypeScript | Eventos, filtros, dados e lógica da interface |
| Fetch API | Comunicação HTTP prevista com o servidor |

Bootstrap e ícones são carregados por CDN. O projeto usa módulos JavaScript nativos no navegador, sem framework SPA ou bundler configurado.

### 3.2 Estrutura do frontend

```text
frontend/
├── index.html
├── historico.html
├── cadastro.html
├── login.html
├── css/
│   ├── tokens.css
│   └── app.css
└── src/
    ├── api/          # config, api, erros e mock
    ├── componentes/  # Cards, retirada, devolução, conflito e layout
    ├── paginas/      # Lógica específica de cada página
    ├── util/         # DOM, eventos, formatação e avisos
    └── tipos.ts      # Contratos TypeScript dos dados
```

### 3.3 Telas e funcionalidades

| Tela | Arquivo de lógica | Comportamento atual |
|---|---|---|
| Painel (`index.html`) | `paginas/painel.ts` | Indicadores, cards, busca, filtros, ordenação e movimentações |
| Histórico (`historico.html`) | `paginas/historico.ts` | Listagem, filtros por período/tipo/status, busca, paginação local e exportação CSV |
| Cadastro (`cadastro.html`) | `paginas/cadastro.ts` | Arquivo TypeScript vazio; página dedicada ainda sem lógica |
| Login (`login.html`) | `paginas/login.ts` | Arquivo TypeScript vazio; autenticação não implementada |

### 3.4 Componentes reutilizáveis

| Arquivo em `src/componentes/` | Responsabilidade |
|---|---|
| `card-recurso.ts` | Apresentação individual de um recurso |
| `retirada.ts` | Formulário de retirada e envio dos dados |
| `devolucao.ts` | Fluxo de confirmação de devolução |
| `conflito.ts` | Interface de tratamento de conflito |
| `layout.ts` | Elementos compartilhados de layout |

Em `src/util/`, `dom.ts` auxilia a seleção de elementos, `formatar.ts` reúne formatações, `eventos.ts` centraliza eventos e `aviso.ts` auxilia as notificações visuais.

### 3.5 Camada de dados

- `config.ts`: define `USAR_MOCK`, `API_URL`, `SIMULAR_CONFLITO` e usuário demonstrativo.
- `api.ts`: expõe funções como `listarRecursos`, `listarReservas`, `registrarRetirada`, `registrarDevolucao` e `cadastrarRecurso`.
- `mock.ts`: simula a API usando arrays em memória e atraso artificial de 600 ms.
- `erros.ts`: representa falhas da API na interface.
- `tipos.ts`: define interfaces como `Recurso`, `Reserva` e `NovaRetirada`.

```mermaid
flowchart TD
    U[Interação do usuário] --> P[Página ou componente]
    P --> A[api.ts]
    A --> C{USAR_MOCK?}
    C -->|true: atual| M[mock.ts]
    C -->|false: previsto| H[Fetch API]
    M --> R[Atualizar interface]
    H --> R
```

### 3.6 Como demonstrar o frontend

1. Abra o painel e consulte os recursos de exemplo.
2. Utilize a busca ou os filtros para localizar um equipamento ou sala.
3. Selecione um recurso disponível e preencha os dados da retirada.
4. Observe a atualização do status e registre a devolução.
5. Abra o histórico e experimente os filtros e a exportação CSV.

Os dados do mock são mantidos apenas em memória e reinicializados ao recarregar a página ou abrir outra página. Por isso, o histórico aberto em uma nova página pode não refletir movimentações feitas anteriormente no painel. Para simular um conflito, altere `SIMULAR_CONFLITO` para `true` e recompile o frontend. A classificação sala/equipamento é inferida pelo prefixo `PAT-SC-` do patrimônio.

## 4. Integração entre frontend e backend

A integração não se resume a trocar `USAR_MOCK` para `false`. Os contratos atuais são diferentes.

| Operação | Frontend espera | Backend oferece |
|---|---|---|
| Listar recursos | `GET /api/recursos` | `GET /recursos-hospitalares` |
| Cadastrar recurso | `POST /api/recursos` | `POST /recursos-hospitalares` |
| Listar reservas | `GET /api/reservas` | `GET /reservas` |
| Retirada | `POST /api/reservas/checkout` | `POST /reservas` |
| Devolução | `PATCH /api/reservas/:id/checkin` | `PATCH /reservas/:uuid/devolucao` |
| Identificação | ID numérico | UUID público |
| Listagens | Array direto | Objeto com `data` e `_meta` |
| Responsável | Nome e setor em texto | `responsavelUuid` na retirada |
| Datas | `data_retirada`, `data_devolucao` | `dataRetirada`, `dataDevolucao` no DTO |

Para concluir a integração, é necessário ajustar rotas e tipos, adaptar respostas paginadas, selecionar responsáveis cadastrados, alinhar mensagens de erro e configurar acesso entre origens (CORS ou proxy). O campo observação do frontend não possui equivalente na tabela de reservas atual. O `app.ts` não registra middleware CORS nem serviço de arquivos estáticos.

## 5. Instalação e execução

### 5.1 Pré-requisitos

- Git e Node.js 22 (referência do Dockerfile), com npm.
- Docker e Docker Compose para a infraestrutura sugerida, ou PostgreSQL local.
- Navegador moderno e, opcionalmente, VS Code com Live Server/REST Client.

### 5.2 Preparar o projeto

```bash
git clone https://github.com/AntonioJavaDeveloper/mediroom-controle-hospitalar.git
cd mediroom-controle-hospitalar
npm ci
```

Copie `.env.example` para `.env` (`cp .env.example .env` no Linux/macOS ou `Copy-Item .env.example .env` no PowerShell). Configure as variáveis abaixo sem publicar credenciais reais.

| Variável | Finalidade |
|---|---|
| `PORT` | Porta HTTP da API |
| `DB_HOST`, `DB_PORT` | Endereço e porta PostgreSQL |
| `DB_DATABASE` | Banco de desenvolvimento |
| `DB_USERNAME`, `DB_PASSWORD` | Credenciais PostgreSQL |
| `PGADMIN_EMAIL`, `PGADMIN_PASSWORD` | Acesso ao pgAdmin |
| `DB_TEST_DATABASE` | Banco separado para testes |

### 5.3 Executar o backend com Docker

O Compose mapeia a porta externa definida em `PORT` para a porta interna 3000, mas o servidor também lê `PORT`. Para a configuração atual funcionar sem alterar o Compose, use `PORT=3000` no `.env`.

```bash
docker compose up -d db pgadmin
```

Aplique a migration inicial em um banco novo. Exemplo com os nomes padrão de desenvolvimento do `.env.example`:

```bash
docker compose exec -T db psql -v ON_ERROR_STOP=1 -U mediroom -d mediroom_dev < backend/src/banco-de-dados/migrations/001-criar-estrutura-inicial.sql
```

Esse comando usa redirecionamento de shell Bash; no Windows, utilize Git Bash ou execute o SQL pelo Query Tool do pgAdmin (`http://localhost:8080`, host do banco `db`). Não execute novamente a migration em um banco já inicializado. O arquivo `.down.sql` reverte a estrutura e pode apagar dados.

```bash
docker compose up -d api
docker compose logs -f api
```

Acesse `http://localhost:3000/`. A resposta esperada é `{"mensagem":"API MediRoom funcionando!"}`. O Compose não aplica migrations automaticamente.

Para executar a API diretamente no computador, configure `DB_HOST=localhost` se o PostgreSQL estiver acessível localmente, aplique a migration e execute `npm run exec`. Para execução compilada, utilize `npm run build` seguido de `npm start`.

### 5.4 Executar o frontend separadamente

```bash
npm run build:frontend
```

O compilador gera JavaScript em `frontend/dist/`, utilizado pelas páginas HTML. Para recompilar durante o desenvolvimento, execute `npm run dev:frontend`.

Sirva a pasta `frontend/` por um servidor HTTP estático, como Live Server no VS Code, ou, caso tenha Python instalado:

```bash
python -m http.server 5500 --directory frontend
```

Abra `http://localhost:5500/`. O modo mock permite demonstrar a interface sem iniciar a API ou o banco. Não é necessário alterar `USAR_MOCK` para essa demonstração.

## 6. Testes e qualidade

O ZIP contém 45 arquivos `.spec.ts` distribuídos entre `backend/testes/unidade/` e `backend/testes/integracao/`. Isso representa quantidade de arquivos, não quantidade de casos aprovados. Os testes unitários verificam componentes isolados, como agregados, validadores e casos de uso; os de integração verificam a interação entre componentes e infraestrutura. Configure um banco de testes separado antes de executar a suíte. O Vitest desabilita paralelismo entre arquivos para evitar disputas pelo banco.

| Comando | Finalidade |
|---|---|
| `npm test` | Executar suíte Vitest |
| `npm run test:watch` | Testes em modo contínuo |
| `npm run typecheck:test` | Verificar tipos dos testes |
| `npm run check` | Verificar tipos do backend |
| `npm run check:frontend` | Verificar tipos do frontend |
| `npm run lint` | Analisar código de ambas as partes |
| `npm run format:check` | Conferir formatação |
| `npm run format` | Aplicar formatação (altera arquivos) |



## Equipe de desenvolvimento

Conheça os integrantes do projeto MediRoom e seus perfis profissionais no LinkedIn:

| Integrante | LinkedIn |
|---|---|
| Shirley Maria | [LinkedIn](https://www.linkedin.com/in/shirley-maria-dev/) |
| lucaztroz | [LinkedIn](https://www.linkedin.com/in/lucaztroz/) |
| Wellington Rubem | [LinkedIn](https://www.linkedin.com/in/wellington-rubem/) |
| Jean Rodrigues Rabelo | [LinkedIn](https://www.linkedin.com/in/jean-rodrigues-rabelo-4a5042231/) |
