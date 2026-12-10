# MediRoom — Frontend

Interface web do MediRoom para controle de salas, equipamentos e movimentações hospitalares.

O frontend é uma SPA em **TypeScript + Bootstrap**, sem framework. Ele consome a API do backend e é servido como arquivos estáticos.

## Pré-requisitos

- **Node.js 22** (o Dockerfile usa `node:22.23.4`)
- **npm**
- **PostgreSQL 18** (recomendado; o Docker Compose usa `postgres:18.6-alpine3.24`)
- Opcional: **Docker Desktop** com Docker Compose

> A API e o banco podem rodar com Docker. O frontend **não** é servido pelo `docker-compose.yml` atual: ele precisa de um servidor estático na sua máquina.

## Como o projeto está organizado

```text
.
├── backend/               # API Express + PostgreSQL
├── frontend/              # SPA (este diretório)
│   ├── index.html         # entrada da aplicação
│   ├── login.html         # tela de login (design 01)
│   ├── css/               # tokens e estilos
│   ├── src/               # TypeScript da SPA
│   └── dist/              # JS compilado (gerado, não versionado)
├── documentacao/          # documentação técnica
├── docker-compose.yml     # API + PostgreSQL
├── .env.example           # modelo de variáveis de ambiente
└── package.json           # scripts do projeto
```

## Configuração do ambiente

Na raiz do projeto, crie o `.env` a partir do modelo:

```powershell
# PowerShell
Copy-Item .env.example .env
```

```bash
# Bash
cp .env.example .env
```

O `.env.example` já vem com os valores usados pelo ambiente de desenvolvimento:

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORT` | `3001` | Porta pública da API no host |
| `FRONTEND_ORIGIN` | `http://127.0.0.1:5500` | Origem liberada no CORS |
| `MEDIROOM_API_URL` | `http://localhost:3001` | URL da API usada pelo frontend |
| `DB_HOST` | `host.docker.internal` | Host do PostgreSQL |
| `DB_PORT` | `5432` | Porta do PostgreSQL |
| `DB_DATABASE` | `mediroom_dev` | Nome do banco |
| `DB_USERNAME` | `mediroom` | Usuário do banco |
| `DB_PASSWORD` | `mediroom_dev_2026` | Senha do banco |
| `DB_TEST_DATABASE` | `mediroom_dev_test` | Banco usado nos testes |

> O frontend lê a API de `window.MEDIROOM_CONFIG.apiUrl`. O arquivo `frontend/config.js` é gerado a partir de `MEDIROOM_API_URL` pelo script `npm run config:frontend` e não deve ser commitado. Se mudar a porta ou o host da API, ajuste a variável e rode `npm run config:frontend` novamente.

## Opção 1 — Rodar com Docker (API + banco)

### 1. Suba os containers

```bash
docker compose up -d --build
```

Isso sobe:

- `mediroom-api` — API na porta definida em `PORT` (por padrão, `3001` no host)
- `mediroom-postgres` — PostgreSQL na porta `DB_PORT` (por padrão, `5432`)

Acompanhe a API:

```bash
docker compose logs -f api
```

A API responde em:

```text
http://localhost:3001/
```

Resposta esperada:

```json
{ "mensagem": "API MediRoom funcionando!" }
```

### 2. Rode as migrations

As migrations **não rodam automaticamente** na inicialização da API. Na primeira execução (ou depois de atualizar o projeto), rode:

```bash
docker compose exec api npm run migration:run
```

### 3. Popule dados de demonstração (opcional)

```bash
docker compose exec api npm run seed
```

O seed é opcional e **recria os dados do zero**: ele limpa `reservas`, `responsavel` e `recursos_hospitalares` antes de inserir. Os registros são de demonstração e usam datas relativas ao momento em que o seed roda (uma sala, um monitor e uma bomba ficam em uso; o restante tem devoluções nos últimos dias).

### 4. Rode o frontend no host

Em outro terminal, na raiz do projeto:

```bash
npm install
npm run dev:frontend
```

O comando compila o TypeScript do frontend em modo watch e grava em `frontend/dist/`.

Depois sirva a pasta `frontend/` em um servidor estático na porta **5500**:

- **VS Code Live Server:** abra `frontend/index.html` e clique em **Go Live**.
- **npx serve:**

  ```bash
  npx serve frontend -l 5500
  ```

- **Python:**

  ```bash
  python -m http.server 5500 --directory frontend
  ```

A URL depende da raiz do servidor estático:

- **Live Server aberto na raiz do repositório:**

  ```text
  http://127.0.0.1:5500/frontend/index.html#/painel
  ```

- **Servindo a pasta `frontend` (`npx serve frontend` ou `python --directory frontend`):**

  ```text
  http://127.0.0.1:5500/index.html#/painel
  ```

> Não abra o `index.html` diretamente com `file://`. Os módulos ES e as chamadas para a API precisam de um servidor HTTP.

### Comandos úteis do Docker

```bash
# Ver status
docker compose ps

# Logs da API e do banco
docker compose logs -f api
docker compose logs -f db

# Entrar no container da API
docker compose exec api sh

# Parar os containers
docker compose down

# Parar e apagar os dados do PostgreSQL (destrutivo)
docker compose down -v
```

## Opção 2 — Rodar sem Docker

### 1. Instale as dependências

Na raiz do projeto:

```bash
npm install
```

### 2. Crie o banco e o usuário

No PostgreSQL local, crie o banco e o usuário usados no `.env`:

```sql
CREATE ROLE mediroom LOGIN PASSWORD 'mediroom_dev_2026';
CREATE DATABASE mediroom_dev OWNER mediroom;
```

Se o usuário já existir, ajuste a senha ou use outro usuário no `.env`.

### 3. Ajuste o `.env` para o banco local

No `.env`, use:

```env
PORT=3001
FRONTEND_ORIGIN=http://127.0.0.1:5500
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=mediroom_dev
DB_USERNAME=mediroom
DB_PASSWORD=mediroom_dev_2026
```

> No Docker, o `docker-compose.yml` sobrescreve `DB_HOST` para `db`, porque a API fala com o container do PostgreSQL. Rodando direto na máquina, use `localhost`.

### 4. Rode as migrations

```bash
npm run migration:run
```

### 5. Popule dados de demonstração (opcional)

```bash
npm run seed
```

### 6. Suba a API

Modo desenvolvimento, com TypeScript em watch:

```bash
npm run exec
```

A API ficará em `http://localhost:3001`.

Alternativa para rodar o build compilado:

```bash
npm run build
npm start
```

### 7. Suba o frontend

Em outro terminal:

```bash
npm run dev:frontend
```

E sirva a pasta `frontend/` na porta 5500, como descrito na opção com Docker.

## Scripts do projeto

| Script | O que faz |
|---|---|
| `npm run exec` | Sobe a API em modo watch (`tsc-watch` + `tsx`) |
| `npm run start` | Valida os tipos, compila e inicia a API compilada |
| `npm run build` | Gera o build do backend em `backend/dist` |
| `npm run check` | Verifica os tipos do backend |
| `npm run config:frontend` | Gera `frontend/config.js` a partir de `MEDIROOM_API_URL` |
| `npm run dev:frontend` | Gera o `config.js` e compila o frontend em watch para `frontend/dist` |
| `npm run build:frontend` | Gera o `config.js` e compila o frontend uma vez |
| `npm run check:frontend` | Verifica os tipos do frontend |
| `npm run migration:run` | Aplica as migrations pendentes |
| `npm run migration:revert` | Reverte a última migration |
| `npm run seed` | Insere os dados de demonstração |
| `npm test` | Executa os testes com Vitest |
| `npm run lint` | Executa ESLint no backend e no frontend |

## Fluxo rápido de desenvolvimento

Com o banco já configurado, o dia a dia costuma ser:

```bash
# Terminal 1 — API
npm run exec

# Terminal 2 — frontend em watch
npm run dev:frontend
```

E manter o Live Server (ou outro servidor estático) apontando para `frontend/`.

## Deploy do frontend na Vercel

A Vercel hospeda apenas os arquivos estáticos do frontend. A API Express e o PostgreSQL precisam estar em outro host, com a API acessível por HTTPS.

### Configuração do projeto

| Configuração | Valor |
|---|---|
| Root Directory | raiz do repositório |
| Framework Preset | Other |
| Install Command | `npm install` |
| Build Command | `npm run build:frontend` |
| Output Directory | `frontend` |
| Node.js Version | 22.x |

O [`vercel.json`](../vercel.json) na raiz já define o build e o diretório de saída.

### Variável de ambiente

Na Vercel, defina a variável para **Production** e, se usar previews, também para **Preview**:

```env
MEDIROOM_API_URL=https://sua-api.exemplo.com
```

O build gera `frontend/config.js` com essa URL. O arquivo não é versionado.

> Em produção na Vercel, a URL precisa usar `https://`; o script de build falha se receber `http://`.

### Ordem recomendada do deploy

1. Suba o backend e obtenha a URL pública da API.
2. Configure `MEDIROOM_API_URL` na Vercel e faça o deploy do frontend.
3. Copie a URL de produção da Vercel.
4. No backend, configure:
   ```env
   FRONTEND_ORIGIN=https://seu-projeto.vercel.app
   ```
5. Reinicie ou redeploye a API para ela reler o CORS.
6. Teste no navegador e confira o header `Access-Control-Allow-Origin`.

CORS é configuração de runtime do backend; não é necessário rebuildar o frontend ao alterá-lo.

### Preview Deployments

Cada preview da Vercel pode ter uma URL própria. Como o backend libera origens exatas, adicione as URLs necessárias em `FRONTEND_ORIGIN`, separadas por vírgula:

```env
FRONTEND_ORIGIN=https://seu-projeto.vercel.app,https://seu-projeto-git-branch.vercel.app
```

### Deploy pela CLI

```bash
npx vercel
npx vercel --prod
```

## Problemas comuns

### A página abre, mas os dados não carregam

Verifique:

1. A API está rodando em `http://localhost:3001`.
2. O `.env` tem `DB_HOST` correto (`db` no Docker, `localhost` sem Docker).
3. As migrations foram aplicadas.
4. O console do navegador não mostra erro de CORS.

Se a origem do frontend não for `http://127.0.0.1:5500`, adicione-a em `FRONTEND_ORIGIN` e reinicie a API.

### `Cannot find module .../dist/roteador.js`

O frontend ainda não foi compilado. Rode:

```bash
npm run build:frontend
```

ou deixe `npm run dev:frontend` rodando.

### Em produção o frontend ainda chama `localhost`

O `frontend/config.js` não foi gerado com a URL correta, ou a variável não foi definida. Confira `MEDIROOM_API_URL` e rode:

```bash
npm run config:frontend
```

Na Vercel, altere a variável e faça um novo deploy.

### O build da Vercel falha pedindo `MEDIROOM_API_URL`

Defina a variável no projeto da Vercel antes do deploy. O build bloqueia URLs `http://` em produção para evitar conteúdo misto.

### `password authentication failed for user "mediroom"`

As credenciais do `.env` não batem com o banco. Confira `DB_USERNAME`, `DB_PASSWORD` e `DB_DATABASE`.

### A API não conecta no banco dentro do Docker

Dentro dos containers, o host do banco é `db`, não `localhost`. O `docker-compose.yml` já define `DB_HOST: db` para o serviço `api`.

### A porta 5500 já está em uso

Use outra porta no servidor estático e adicione a nova origem em `FRONTEND_ORIGIN`:

```env
FRONTEND_ORIGIN=http://127.0.0.1:5500,http://127.0.0.1:5501
```

Depois reinicie a API.

## Documentação relacionada

- [Documentação do frontend](../documentacao/frontend/README.md)
- [Arquitetura](../documentacao/frontend/arquitetura.md)
- [Design system e acessibilidade](../documentacao/frontend/design-system.md)
- [Fluxos, API e QA](../documentacao/frontend/fluxos-e-qa.md)
- [Configuração do Docker Compose](../docker-compose.yml)
- [Variáveis de ambiente](../.env.example)

## Observações atuais

- A aplicação abre em `login.html`; sem sessão salva, qualquer rota de `index.html` redireciona para o login.
- A sessão fica em `localStorage` (`mediroom.usuario`) e só é encerrada pelo botão **Sair**, que devolve para `login.html`.
- **Só o login é mockado** (`src/util/autenticacao.ts`): matrículas `12345`, `67890` ou `54321`, com qualquer senha. Recursos, reservas e responsáveis continuam vindo do backend via `src/api/api.ts`.
- Bootstrap, Bootstrap Icons e a fonte Nunito Sans vêm de CDN; é necessário acesso à internet no ambiente de desenvolvimento.
