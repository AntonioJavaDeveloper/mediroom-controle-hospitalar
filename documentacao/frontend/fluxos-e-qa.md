# Fluxos, API e QA

## 1. Endpoints consumidos pelo frontend

Base: definida em `frontend/config.js`, gerado a partir de `MEDIROOM_API_URL` (padrão local: `http://localhost:3001`).

| Método | Rota | Função no frontend | Uso |
|---|---|---|---|
| GET | `/recursos-hospitalares?pagina=&limite=` | `listarRecursos()` | listar salas/equipamentos |
| POST | `/recursos-hospitalares` | `cadastrarRecurso()` | cadastrar ativo |
| GET | `/reservas?pagina=&limite=` | `listarReservas()` | listar retiradas/devoluções |
| POST | `/reservas` | `registrarRetirada()` | registrar retirada |
| PATCH | `/reservas/:uuid/devolucao` | `registrarDevolucao()` | concluir devolução |
| DELETE | `/reservas/:uuid/devolucao` | `desfazerDevolucao()` | desfazer a devolução |
| GET | `/responsaveis?pagina=&limite=` | `listarResponsaveis()` | listar responsáveis |
| GET | `/responsaveis/credenciais?credenciais=` | `buscarResponsavelPorCredenciais()` | detectar credencial duplicada |
| POST | `/responsaveis` | `cadastrarResponsavel()` | cadastrar responsável |

As coleções são paginadas pelo backend (100 itens por página). O frontend percorre todas as páginas em `listarTudo()` para montar a lista completa usada nas telas.

## 2. Painel

1. A tela chama `listarRecursos()` e `listarReservas()` em paralelo.
2. Calcula indicadores: salas livres, equipamentos disponíveis, em uso e devoluções do dia.
3. Renderiza os cards com filtros por tipo e disponibilidade, ordenação e busca.
4. Exibe 9 recursos por página.
5. Atualiza automaticamente a cada **15 segundos**.
6. Pausa o polling quando a aba fica oculta e atualiza na hora ao voltar.
7. O botão `/` foca a busca da barra superior (somente no painel).
8. Ao concluir uma retirada/devolução/desfazer, o evento global recarrega a tela e destaca o recurso afetado.

Estados relevantes:

- carregando: `aria-busy` na grade;
- vazio: mensagem de estado vazio;
- erro de rede: selo “Reconectando...” após duas falhas seguidas;
- recurso em uso sem reserva ativa: card mostra aviso e ação desabilitada.

## 3. Movimentações

1. Abas: **Ativas**, **Concluídas** e **Todas**.
2. Filtros: busca textual, período (Hoje, Últimos 7 dias, Todos) e tipo (Todos, Salas, Equipamentos).
3. “Limpar filtros” fica desabilitado quando não há filtro ativo.
4. “Exportar CSV” gera o arquivo no cliente a partir da lista filtrada.
5. Tabela com 10 linhas por página.
6. A ação **Devolver** aparece nas reservas ativas e abre o mesmo modal de devolução do painel.

## 4. Cadastro de ativo

1. Escolha do tipo em cards: **Sala cirúrgica** ou **Equipamento**.
2. O tipo define o prefixo do patrimônio:
   - sala: `PAT-SC-`;
   - equipamento: `PAT-EQ-`.
3. Regra do patrimônio: prefixo + até 10 caracteres alfanuméricos.
4. Nome e patrimônio alimentam a pré-visualização do card em tempo real.
5. O envio passa pelo modal central de confirmação.
6. Em sucesso, o ativo é criado e a tela é atualizada; em erro, a mensagem é exibida sem perder os dados.

## 5. Responsáveis

1. Formulário com nome, credenciais e setor.
2. Antes de enviar, o frontend consulta as credenciais:
   - 404 → credenciais livres, segue o cadastro;
   - 200 → credenciais já cadastradas, mostra falha e não envia.
3. O cadastro passa pelo modal de confirmação.
4. A lista é carregada completa e filtrada/paginada no cliente (4 por página).
5. O botão “Limpar” restaura o formulário.

## 6. Retirada

### Abertura

A gaveta pode ser aberta de duas formas:

- botão **Nova retirada** na barra superior (presente em todas as telas);
- botão **Retirar** / **Reservar sala** em um card de recurso disponível.

A gaveta é injetada uma vez em [`gaveta-retirada.ts`](../../frontend/src/componentes/gaveta-retirada.ts) e controlada por [`retirada.ts`](../../frontend/src/componentes/retirada.ts).

Ao abrir a gaveta — tanto pelo card quanto pelo botão **Nova retirada** — a lista de ativos e a lista de responsáveis são recarregadas. Isso garante que um responsável cadastrado nesta sessão apareça imediatamente na retirada.

Não existe lista local de responsáveis de demonstração. A lista vem exclusivamente de `GET /responsaveis`; se a API falhar, o campo mostra “Não foi possível carregar os responsáveis”. A equipe solicitante é montada a partir dos setores dos responsáveis cadastrados.

### Campos

- ativo;
- responsável pela retirada;
- equipe solicitante;
- procedimento;
- observação opcional.

Data e hora da retirada são registradas automaticamente ao confirmar.

### Conflito (409)

Se o recurso já estiver em uso, o backend responde `409`. O frontend:

1. busca a reserva ativa;
2. mostra quem está com o recurso, procedimento, retirada e tempo de uso;
3. apresenta as alternativas disponíveis;
4. permite retirar uma alternativa, reaproveitando os dados já preenchidos.

O recurso não é liberado à força pelo frontend; a decisão continua no backend.

## 7. Devolução com Desfazer

Este é o fluxo mais sensível do frontend no momento.

### Caminho feliz

1. O usuário clica em **Registrar devolução** ou **Liberar sala**.
2. O modal mostra:
   - recurso e patrimônio;
   - responsável e setor;
   - procedimento;
   - retirada;
   - devolução prevista (“agora”);
   - tempo de uso.
3. O usuário confirma.
4. O frontend chama `PATCH /reservas/:uuid/devolucao`.
5. O backend:
   - marca `data_devolucao`;
   - marca o recurso como disponível;
   - devolve a reserva atualizada.
6. O modal fecha e o card volta para “Disponível”.
7. O painel/histórico é atualizado pelo evento de movimentação.
8. Aparece o snackbar:

```text
[✓]  Devolução registrada              [Desfazer]  [×]
     Sala cirurgia já está disponível.
     ────────────────────────────────────────────────
```

### Desfazer

1. O snackbar fica disponível por **10 segundos**.
2. O tempo pausa no hover e no foco do teclado.
3. Ao clicar em **Desfazer**:
   - o botão muda para “Desfazendo...” e é desabilitado;
   - o frontend chama `DELETE /reservas/:uuid/devolucao`.
4. O backend valida em transação:
   - a reserva existe e está devolvida;
   - a devolução aconteceu dentro da janela de **5 minutos**;
   - o recurso está disponível;
   - não existe outra reserva ativa para o recurso.
5. Se tudo estiver certo:
   - `data_devolucao` volta para `null`;
   - o recurso volta para indisponível;
   - o card reaparece como “Em uso”;
   - o histórico volta a tratar a reserva como ativa;
   - aparece “Devolução desfeita / Sala cirurgia voltou para Em uso.”
6. Se o recurso já tiver sido reservado novamente, o backend responde `409`:
   > “Não foi possível desfazer: o recurso já foi reservado novamente.”
7. Se o prazo tiver expirado ou a reserva já estiver ativa, o backend responde `422`:
   > “Não foi possível desfazer: o prazo expirou ou a reserva não está mais devolvida.”

### Comportamento do snackbar

| Situação | Resultado |
|---|---|
| Devolução recém-confirmada | snackbar com “Desfazer” por 10s |
| Mouse sobre o snackbar | tempo pausa |
| Foco no botão/fechar | tempo pausa |
| Clique em “Desfazer” | botão vira “Desfazendo...”, depois sucesso/erro |
| Clique no “×” | snackbar fecha; devolução permanece |
| Tempo esgotado | snackbar fecha; devolução permanece |
| Nova devolução antes da anterior expirar | o novo snackbar substitui o anterior |
| `prefers-reduced-motion` | barra de progresso oculta; transição reduzida |

O modal também foi ajustado para fechar corretamente quando a confirmação acontece durante a animação de abertura do Bootstrap.

## 8. Erros e mensagens

| Situação | Tratamento |
|---|---|
| Sem conexão | `ErroApi.status = 0`; selo “Reconectando...”; mensagem orientando tentar de novo |
| 404 | mensagem específica de registro não encontrado |
| 409 na retirada | tela de conflito com auditoria e alternativas |
| 409 no desfazer | recurso já reservado novamente |
| 422 no desfazer | prazo expirado ou reserva não devolvida |
| Erro de validação de campo | borda/mensagem no campo + foco no primeiro erro |
| Erro inesperado | toast de erro com mensagem do backend ou fallback |

## 9. Checklist manual de QA

### Painel

- [ ] KPIs batem com a lista de recursos.
- [ ] Filtros de tipo e disponibilidade combinam corretamente.
- [ ] Busca por nome/patrimônio funciona.
- [ ] A busca do topo aparece somente no painel; nas demais rotas, fica oculta.
- [ ] Ordenação por status, nome e patrimônio funciona.
- [ ] Paginação mantém filtros.
- [ ] Card em uso mostra responsável, procedimento e tempo.
- [ ] Polling atualiza em até 15s.
- [ ] Aba oculta pausa o polling; ao voltar, atualiza.
- [ ] “Nova retirada” abre a gaveta.
- [ ] “Registrar devolução” abre o modal correto.

### Devolução e Desfazer

- [ ] Confirmar devolução fecha o modal e mostra o snackbar.
- [ ] O snackbar não sobrepõe o “×” ao “Desfazer”.
- [ ] “Desfazer” reabre a mesma reserva e o card volta para “Em uso”.
- [ ] O recurso volta a ficar indisponível no backend.
- [ ] O tempo pausa no hover e no foco.
- [ ] O snackbar fecha sozinho após 10s.
- [ ] Fechar no “×” mantém a devolução.
- [ ] Se o recurso for reservado por outra pessoa, o desfazer mostra 409.
- [ ] Se o prazo expirar, o desfazer mostra 422.
- [ ] Confirmação rápida (durante a animação do modal) fecha o modal corretamente.

### Movimentações

- [ ] Abas Ativas/Concluídas/Todas filtram corretamente.
- [ ] Filtros de período e tipo funcionam juntos.
- [ ] “Limpar filtros” só habilita quando há filtro.
- [ ] CSV contém apenas as linhas filtradas.
- [ ] Ação “Devolver” abre o modal e atualiza a linha após concluir.
- [ ] Após desfazer, a linha volta para ativa.

### Cadastro

- [ ] Troca de tipo ajusta o prefixo do patrimônio.
- [ ] Patrimônio inválido é bloqueado com mensagem clara.
- [ ] Pré-visualização acompanha nome/patrimônio.
- [ ] Modal de confirmação mostra os dados corretos.
- [ ] Erro do backend mantém o formulário preenchido.

### Responsáveis

- [ ] Credencial duplicada é bloqueada antes do POST.
- [ ] Credencial livre permite cadastrar.
- [ ] Busca filtra por nome/credencial/setor.
- [ ] Paginação funciona após filtrar.
- [ ] “Limpar” restaura o formulário.

### Acessibilidade e responsividade

- [ ] Navegação completa por Tab/Shift+Tab.
- [ ] Foco visível em todos os controles.
- [ ] Esc fecha modais e gaveta.
- [ ] Modais prendem o foco e devolvem ao botão de origem.
- [ ] Zoom de 200% sem perda de conteúdo.
- [ ] Layout de 390px sem rolagem horizontal indevida.
- [ ] Snackbar legível e acionável no mobile.
- [ ] Contraste conferido nos textos e bordas de controle.

## 10. Limitações conhecidas

- **Login:** `login.html` é a primeira tela. A sessão fica em `localStorage`; sem ela, `index.html` redireciona para o login. A autenticação é mockada (`util/autenticacao.ts`): use `12345`, `67890` ou `54321`, com qualquer senha. Os demais dados vêm do backend.
- **Sair:** encerra a sessão e volta para `login.html` — é o único caminho de volta ao login.
- **Busca global:** a busca da barra superior é exclusiva do painel; nas demais telas ela é ocultada.
- **CDN:** Bootstrap, ícones e fonte dependem de internet.
- **Auditoria do desfazer:** não há tabela de eventos; o desfazer limpa `data_devolucao` da mesma reserva.
- **Tipo do recurso:** deriva do prefixo do patrimônio (`PAT-SC-` = sala; demais = equipamento).
- **Sem testes automatizados de UI:** este checklist é a validação atual.
