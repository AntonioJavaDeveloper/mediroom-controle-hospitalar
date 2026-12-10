# Design system e acessibilidade

## 1. Direção visual

O MediRoom usa uma identidade própria inspirada em proximidade/cuidado (J&J) e precisão clínica (Einstein), sem copiar marcas ou elementos proprietários.

Decisões atuais:

- vermelho institucional como cor de marca e ação;
- canvas **branco** para não competir com o conteúdo;
- neutros quentes em superfícies secundárias;
- azul profundo reservado para informação, quando necessário;
- cantos arredondados (16px nos cards principais);
- tipografia Nunito Sans;
- foco em legibilidade, prevenção de erro e leitura rápida.

## 2. Arquitetura de tokens

[`css/tokens.css`](../../frontend/css/tokens.css) tem três camadas:

```text
1. Primitivos        → valores de cor, fonte, raio
2. Semânticos        → superficie, foco, botão, input, avatar, destaque
3. Ponte Bootstrap   → --bs-* apontando para os nossos tokens
```

Regra: componentes devem consumir **tokens semânticos** sempre que existirem. Valores hex/rgba soltos só são aceitos em casos muito específicos e documentados.

### Primitivos de marca

| Token | HEX | Uso |
|---|---|---|
| `--mr-vermelho` | `#C8102E` | marca, CTA, links, estados ativos |
| `--mr-vermelho-hover` | `#A60D25` | hover/active de ações |
| `--mr-vermelho-texto` | `rgb(200, 16, 46)` | texto e links sobre fundos claros |
| `--mr-vermelho-100` | `#F7D9DA` | avatares e realce de marca |
| `--mr-vermelho-suave` | `#FBEAEA` | fundo de menu ativo, ícones e botão Desfazer |

### Secundária / informação

| Token | HEX | Uso |
|---|---|---|
| `--mr-azul-900` | `#072B3D` | azul mais escuro de apoio |
| `--mr-azul-700` | `#0B4F6C` | informação |
| `--mr-azul-100` | `#D9E8EF` | fundo informativo |
| `--mr-azul-050` | `#E8F1F5` | fundo informativo suave |

O azul não é usado como cor principal de navegação ou CTA nesta direção. Ele fica disponível para mensagens informativas.

### Neutros quentes

| Token | HEX | Uso |
|---|---|---|
| `--mr-tinta` | `#241F1C` | texto principal |
| `--mr-tinta-2` | `#5C544D` | texto secundário |
| `--mr-tinta-3` | `#756C63` | texto de apoio, placeholder |
| `--mr-linha` | `#E9E3DC` | divisores e bordas decorativas |
| `--mr-linha-2` | `#DCD3C8` | contornos sutis |
| `--mr-borda-controle` | `#8F8579` | borda de inputs, botões e chips (>= 3:1) |
| `--mr-fundo` | `#FFFFFF` | canvas |
| `--mr-fundo-2` | `#FAF7F2` | superfícies sutis |
| `--mr-fundo-3` | `#F3EDE6` | hover de superfícies sutis |

### Status

| Token | Texto | Fundo | Borda | Uso |
|---|---|---|---|---|
| `--mr-verde` | `#0E7A3E` | `#E6F4EC` | `#B9E0C8` | disponível / sucesso |
| `--mr-ambar` | `#8F5600` | `#FFF3DC` | `#F2D49A` | em uso / atenção |
| `--mr-vinho` | `#8E1330` | `#FCEEF1` | `#F1C3CE` | erro |
| `--mr-info` | `#0B4F6C` | `#E8F1F5` | `#B9D4E2` | informação |

Status **sempre** combina cor + texto (ou ícone + texto). Nunca use apenas a cor para comunicar disponibilidade, uso ou erro.

### Semânticos

| Token | Valor | Uso |
|---|---|---|
| `--mr-superficie` | `#FFFFFF` | cards, modais, gavetas |
| `--mr-texto-inverso` | `#FFFFFF` | texto sobre CTA |
| `--mr-foco` | `#8A1F2A` | anel de foco |
| `--mr-btn-primario-fundo` | `var(--mr-vermelho)` | CTA |
| `--mr-btn-primario-fundo-hover` | `var(--mr-vermelho-hover)` | hover/active |
| `--mr-btn-secundario-borda` | `var(--mr-borda-controle)` | botão outline |
| `--mr-btn-foco-anel` | branco + `--mr-foco` | foco de botão |
| `--mr-input-borda` | `var(--mr-borda-controle)` | input |
| `--mr-input-foco-borda` | `var(--mr-foco)` | foco de input |
| `--mr-input-foco-anel` | `0 0 0 1px var(--mr-foco)` | anel de input |
| `--mr-input-erro` | `var(--mr-vinho)` | erro de campo |
| `--mr-avatar-fundo` | `var(--mr-vermelho-100)` | avatar |
| `--mr-avatar-texto` | `var(--mr-vermelho-hover)` | iniciais do avatar |

### Contrastes medidos

| Combinação | Contraste |
|---|---|
| `#C8102E` sobre branco | 5,88:1 |
| Branco sobre `#C8102E` | 5,88:1 |
| `#C8102E` sobre `#FBEAEA` | 5,06:1 |
| `#A60D25` sobre `#FBEAEA` | 6,67:1 |
| `#5C544D` sobre `#FAF7F2` | 6,94:1 |
| `#756C63` sobre branco | 5,15:1 |
| `#756C63` sobre `#FAF7F2` | 4,81:1 |
| `#8F8579` sobre branco | 3,62:1 |
| `#8A1F2A` sobre branco | 9,09:1 |
| `#241F1C` sobre branco | 16,31:1 |
| `#0E7A3E` sobre `#E6F4EC` | 4,78:1 |
| `#8F5600` sobre `#FFF3DC` | 5,46:1 |
| `#8E1330` sobre `#FCEEF1` | 8,15:1 |

Todos os pares de texto normal acima atendem **WCAG 2.2 AA (4,5:1)**. Bordas de controle atendem **3:1**.

## 3. Tipografia

Família: **Nunito Sans** (`400`, `600`, `700`, `800`), com fallback `system-ui, sans-serif`.

Escala usada na interface:

| Papel | Tamanho | Peso |
|---|---|---|
| Título de página | 24–28px (`1.5–1.75rem`) | 800 |
| Título de modal/gaveta | 20–21px | 800 |
| Título de seção | 18–20px | 700/800 |
| Corpo/UI | 14–15px | 600 |
| Texto de apoio | 12–13px | 500/600 |
| Rótulo de tabela | 11–12px | 700/800 |

Regras:

- Evite menos de 12px para texto corrido; rótulos auxiliares de tabela podem usar 11px em contextos densos.
- Títulos usam `font-weight: 800`.
- Evite blocos longos em caixa alta; use caixa alta apenas em rótulos pequenos de tabela/seção.
- O corpo padrão do Bootstrap é 16px; componentes podem usar 13–15px para densidade de sistema operacional.

## 4. Espaçamento, raios e sombras

### Espaçamento

Escala base de 4px:

```text
4 · 8 · 12 · 16 · 20 · 24 · 28 · 32
```

Usos recorrentes:

- padding de card: 16–20px;
- padding de página: 28px 32px 32px;
- gap entre cards: 16px;
- gap entre ícone e texto: 8–10px;
- botões: altura 38–44px, padding horizontal 12–18px.

### Raios

| Token/valor | Uso |
|---|---|
| `--bs-border-radius` = 8px | botões, inputs, chips |
| 10px | blocos internos da gaveta |
| 12px | cards internos, modais, gaveta |
| 16px | `.mr-card`, `.mr-kpi`, `.mr-recurso-card`, `.mr-atividade`, `.mr-toast` |
| 999px | pills, badges, chips |

### Sombras

| Token | Uso |
|---|---|
| `--mr-sombra-suave` | cards e KPI |
| `--mr-sombra-sm` | botões elevados |
| `--mr-sombra-popover` | popovers e snackbar |
| `--mr-sombra-gaveta` | offcanvas |
| `--mr-sombra-confirmacao` | modal de confirmação |
| `--mr-sombra-modal` | modal de devolução |

## 5. Componentes

### Layout da aplicação

- Menu lateral fixo (`position: sticky`, altura de 100vh).
- Barra superior fixa (`position: sticky; top: 0`) com fundo `--mr-superficie` e borda inferior; o conteúdo rola por baixo dela.

### Botões

| Variante | Aparência | Uso |
|---|---|---|
| Primário | fundo `#C8102E`, texto branco | ação principal da tela |
| Outline | fundo branco, borda `#8F8579`, texto `#241F1C` | ações secundárias e de tabela |
| Ghost/texto | sem fundo, texto vermelho ou tinta | links de ação |
| Desabilitado | fundo `#DCD3C8`, texto `#756C63` | ação indisponível |

Estados:

- `hover`: primário `#A60D25`; outline com borda/texto `#C8102E`.
- `focus-visible`: anel branco + `#8A1F2A` (2px + offset).
- `active`: mesmo tom do hover.
- `disabled`: cursor `not-allowed`, sem hover.

Regra: **uma ação primária por view**. Em tabelas, “Devolver” usa outline para não competir com “Nova retirada”.

### Inputs

- Fundo branco, borda `#8F8579`, raio 8px, altura 44px nos formulários principais.
- `focus`: borda `#8A1F2A` + anel de 1px.
- `erro`: borda/texto `#8E1330`; mensagem sempre textual, não só a cor.
- `sucesso`: `#0E7A3E` quando aplicável.
- `disabled`: contraste reduzido, mas ainda legível.
- Placeholder usa `--mr-tinta-3`.
- Rótulos ficam acima do campo; texto de ajuda abaixo, em 12–13px.

### Cards e KPI

- `.mr-card`: branco, borda `#E9E3DC`, raio 16px.
- `.mr-kpi`: branco, borda, raio 16px, sombra suave.
- `.mr-recurso-card` e `.mr-atividade`: mesmo vocabulário, raio 16px.
- O status do recurso é um badge com texto + cor (`Disponível`, `Em uso`).
- Não remova a borda dos cards no canvas branco sem adicionar outra separação visual.

### Badges e status

- Sempre com texto.
- `dot` é complemento, não o único indicador.
- Cores de status são fixas e não devem ser usadas como decoração.

### Abas, filtros e paginação

- Aba ativa: borda inferior vermelha + texto vermelho; `aria-selected`/estado visual.
- Chips de filtro: borda `#8F8579`, fundo branco; ativo com fundo de marca.
- Paginação ativa: fundo `#C8102E`, texto branco.
- Todos os controles têm `:focus-visible` com o anel `#8A1F2A`.

### Tabelas

- Cabeçalho com fundo `#FAF7F2` e texto `#5C544D` (6,94:1).
- Linhas separadas por `#E9E3DC`.
- Tabelas largas usam um wrapper com rolagem horizontal.
- Na tabela de Movimentações a coluna **Ação** fica presa à direita (`position: sticky`) para o botão continuar visível quando a rolagem horizontal aparece.
- A ação principal da linha é outline; não use vários botões primários na mesma tabela.

### Gaveta e modais

- Offcanvas à direita, branco, sombra `--mr-sombra-gaveta`.
- Modal de devolução: `modal-dialog-scrollable`, rodapé com ações, foco preso.
- Modal de confirmação: etapas confirmar → sucesso/erro, com foco preso.
- O botão que abriu recebe o foco de volta ao fechar.
- Em viewports baixas, o corpo do modal não pode colapsar; filhos usam `flex: 0 0 auto`.

### Snackbar / toast com ação

Anatomia:

```text
[ícone]  Título em negrito                 [Desfazer]  [×]
         Detalhe em texto secundário
         ────────────────────────────────────────────────
         barra de progresso
```

Regras:

- Largura máxima: 420px; no mobile, `calc(100vw - 24px)`.
- Fundo branco, borda `#E9E3DC`, raio 16px, sombra `--mr-sombra-popover`.
- Ícone verde para sucesso, vinho para erro.
- Ação “Desfazer” com fundo `#FBEAEA`, texto `#A60D25`, altura mínima de 40px.
- “×” é um botão de 32px, **inline**, com 10px de distância da ação; nunca sobreposto.
- Barra de progresso de 3px na base.
- O tempo pausa no hover e no foco do teclado.
- `role="status"` para sucesso e `role="alert"` para erro.
- Em `prefers-reduced-motion`, a barra de progresso é escondida e a transição do toast é removida.
- Um toast de desfazer por vez: o mais recente substitui o anterior.

## 6. Movimento

- Fade de troca de conteúdo: curto (≈150–200ms).
- Hover/focus: 150ms.
- Nada de animações longas ou looping.
- Sempre respeite `prefers-reduced-motion`.

## 7. Acessibilidade — checklist

- [ ] Contraste de texto ≥ 4,5:1 e de componentes ≥ 3:1.
- [ ] Nenhum estado depende só de cor.
- [ ] Todos os controles são alcançáveis por teclado.
- [ ] Foco visível em links, botões, inputs, abas, paginação e ações de toast.
- [ ] Alvos de toque com pelo menos 24×24px (ideal 40–44px).
- [ ] Modais/gavetas com foco preso e retorno de foco ao fechar.
- [ ] Mensagens de erro associadas ao campo (`aria-describedby`, `role="alert"` quando apropriado).
- [ ] Textos alternativos/`aria-label` em ícones que comunicam ação.
- [ ] Conteúdo não quebra em zoom de 200%.
- [ ] Tabelas largas têm rolagem horizontal acessível.
- [ ] Toasts com ação pausam no hover/foco e têm botão de fechar.
- [ ] `prefers-reduced-motion` respeitado.

## 8. Faça e não faça

### Faça

- Use `var(--mr-*)` para cores, foco, superfícies e sombras.
- Use `:focus-visible` com o anel `--mr-foco`.
- Combine cor + texto + ícone para status.
- Mantenha uma única ação primária por tela.
- Use 16px de raio nos cards principais e 8px nos controles.
- Teste com teclado e com zoom.

### Não faça

- Não use hex/rgba soltos em componentes novos.
- Não use azul como CTA principal nesta direção.
- Não use verde/âmbar/vinho como decoração.
- Não coloque o “×” absoluto sobre a ação do snackbar.
- Não remova o foco nativo sem substituir por um anel visível.
- Não dependa de hover para revelar informação essencial.
- Não crie uma segunda ação primária na mesma view.

## 9. Exemplo de uso

```css
.minha-superficie {
  background: var(--mr-superficie);
  border: 1px solid var(--mr-linha);
  border-radius: 16px;
  color: var(--mr-tinta);
}

.minha-acao:hover {
  border-color: var(--mr-vermelho);
  color: var(--mr-vermelho);
}

.minha-acao:focus-visible {
  outline: 2px solid var(--mr-foco);
  outline-offset: 2px;
}
```
