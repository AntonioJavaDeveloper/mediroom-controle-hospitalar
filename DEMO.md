
@'
# MediRoom — Modo Demonstração

## Sobre

Esta versão do MediRoom possui um modo de demonstração que permite apresentar as principais funcionalidades da aplicação sem necessidade de conexão com o backend ou banco de dados.

Os dados utilizados são fictícios e ficam armazenados no navegador por meio do localStorage.

## Funcionalidades demonstradas

- Login e identificação do responsável.
- Painel de disponibilidade de salas e equipamentos.
- Registro de retirada de equipamentos.
- Registro de devolução.
- Consulta ao histórico de movimentações.

## Como executar

1. Clone o repositório.
2. Instale as dependências:

   ```bash
   npm install
   ```

3. Gere os arquivos JavaScript do frontend:

   ```bash
   npm run build:frontend
   ```

4. Abra a pasta frontend no VS Code.
5. Abra o arquivo login.html com a extensão Live Server.
6. A aplicação será aberta no navegador.

## Acesso demonstrativo

- Matrícula: `12345`
- Senha: `demo123`

A senha é apenas ilustrativa. Não existe autenticação real nesta versão.

## Importante

Este modo utiliza dados simulados e não realiza operações em um banco de dados real.

As alterações ficam armazenadas no navegador utilizado na demonstração. Limpar os dados do site pode apagar os registros.

O modo de demonstração não substitui a integração definitiva com o backend e o PostgreSQL.

**MediRoom — Rastreabilidade e gestão de recursos hospitalares.**
'@ | Set-Content -Path DEMO.md -Encoding utf8
