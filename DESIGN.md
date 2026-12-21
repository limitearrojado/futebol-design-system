# DESIGN.md · Apps de futebol

Estado: **proposta v0.1, por aprovar pelo Louis.** Depois de aprovado, este ficheiro é a fonte da verdade para toda a UI das seis apps (football-analysis-notepad, futebol-treinador, -jogador, -guarda-redes, -exercicios, -marketplace).

Direção: **Jogo à noite.** O fundo é o estádio às escuras, o verde é o relvado debaixo dos holofotes, o brilho só aparece onde está a jogada. Referência pedida pelo Louis: xfield.app (fundo quase preto, verde #27AE60, halo verde nos botões, luz radial no topo).

## 1. Princípios

1. **O verde é um holofote, não é tinta.** Verde e glow marcam uma coisa de cada vez: selecionado, ação principal, em direto.
2. **Escuro com fundo de relva.** Neutros com um toque de verde. Profundidade por níveis de superfície e linhas de 1px, não por sombras.
3. **Números como num marcador.** Resultados, minutos e estatísticas em letra condensada.
4. **Densidade de ferramenta de trabalho.** Usa-se no treino e no jogo: compacto e legível antes de bonito.

## 2. Cor

Valores em `tokens/tokens.json`. As apps usam só os nomes semânticos.

| Token (Tailwind) | Variável CSS | Valor | Uso |
|---|---|---|---|
| `fa-field` | `--fds-bg-field` | #040605 | Campos de texto, relvado, zonas afundadas |
| `fa-app` | `--fds-bg-app` | #060908 | Fundo da app |
| `fa-bar` | `--fds-bg-bar` | #090D0B | Barras de topo e laterais |
| `fa-panel` | `--fds-bg-panel` | #0C110F | Painéis |
| `fa-card` | `--fds-bg-card` | #101614 | Cartões |
| `fa-ctl` | `--fds-bg-control` | #131A17 | Botões secundários |
| `fa-raise` | `--fds-bg-raised` | #18201D | Menus e popovers |
| `fa-hover` | `--fds-bg-hover` | #1E2824 | Hover |
| `fa-sel` | `--fds-bg-selected` | #11261A | Selecionado |
| `fa-line` / `line2` / `line3` | `--fds-border-*` | #19221E / #212C28 / #2E3C36 | Linhas |
| `fa-text` / `text2` / `mute` / `mute2` | `--fds-text-*` | #E8EEEA / #A9B8B0 / #8A9A92 / #7E8E86 | Texto |
| `fa-accent` | `--fds-accent-default` | #34CF72 | Realce: texto, ícones, traços |
| `fa-accent-solid` | `--fds-accent-solid` | #22B85F | Fundo do botão principal (texto `fa-on-accent` #04140A) |
| `fa-accent-soft` | `--fds-accent-soft` | verde a 12% | Fundo suave de realce |
| `fa-danger` / `warn` / `info` / `gold` | `--fds-status-*` | #F0564A / #F5B544 / #4FB3F6 / #FBD46B | Estados. Nunca substituem o realce |

Escala completa do verde em `brand-50` a `brand-950`. Só existe tema escuro. Contraste mínimo 4,5:1, verificado no build.

Cores de dados (equipa A/B, zonas do campo, tipos de evento) não fazem parte do realce e ficam por definir numa paleta própria (ver "Por resolver").

## 3. Glow

| Token | Uso |
|---|---|
| `shadow-glow-sm` | Item selecionado, campo em foco |
| `shadow-glow-md` | Botão principal, cartão ativo |
| `shadow-glow-lg` | Um por ecrã: golo, em direto, hover do botão principal |
| `text-shadow-glow` | Número em destaque |
| `shadow-focus` | Foco do teclado em qualquer controlo |
| `--fds-glow-ambient` | Luz de holofote no topo de uma área, uma vez por ecrã |

Não se usa glow em texto corrido, em erros e avisos, em mais de um elemento grande por ecrã, nem como decoração.

## 4. Tipografia

- **Inter** (interface e texto). Decisão: já está nas seis apps e lê-se bem a 13 e 14px em tabelas densas.
- **Barlow Condensed** 600/700 (`font-display`): resultados, minutos, estatísticas, títulos de ecrã em maiúsculas.
- **JetBrains Mono** (`font-mono`): tempos de vídeo e códigos.
- Escala: 11, 12, 13, 14 (base), 16, 18, 22, 28, 36, 48 px. Números sempre com `tabular-nums`.

## 5. Espaçamento, raios e sombras

- Espaço em múltiplos de 4px (escala normal do Tailwind).
- Raios: controlos `rounded-lg` (8), cartões `rounded-xl` (12), modais `rounded-2xl` (16), chips `rounded-full`. Não se usam outros.
- Sombras pretas (`shadow-elev-1..3`) só em elementos que flutuam. Cartões normais não têm sombra.

## 6. Composição

Barra lateral de 200px, cabeçalho de contexto (jogo, sessão, jogador), conteúdo em grelha. Abaixo de 720px a barra lateral passa a navegação inferior e a grelha a uma coluna. Alvos de toque de 44px em ecrãs táteis.

## 7. Componentes

Em `src/components.css`, com prefixo `fds-`: botão (principal, normal, contorno, fantasma, perigo; sm, lg), campo com rótulo e erro, cartão (normal, ativo, elevado), chip e estados, ponto "em direto", separadores, item de navegação, estatística, resultado, tempo, barra de progresso, tabela. Estados cobertos: hover, foco, desativado, erro, selecionado.

## 8. Movimento

120ms para cor e fundo, 200ms para glow, curva `cubic-bezier(0.2, 0.8, 0.2, 1)`. Só o ponto "em direto" pulsa. Respeita `prefers-reduced-motion`.

## 9. Imagem e ícones

Ícones Lucide (já usados), traço de 1,5 a 2px, cor do texto; verde só quando o item está ativo. Assinatura: linhas de campo a 1px (`fds-pitch`, círculo central no cabeçalho).

## 10. Voz

Tratamento por tu, português de Portugal, vocabulário do balneário (jornada, plantel, remate, recuperação). Botões com verbo e objeto: "Guardar análise", "Marcar evento". Nunca "OK" ou "Submeter".

## 11. Proibido

- Azul, índigo ou roxo como cor de ação.
- Gradientes em texto e gradientes decorativos em cartões.
- Glow noutra cor que não o verde.
- Vidro fosco (blur) em painéis.
- Emojis como ícones.
- Valores de cor escritos à mão nas apps: tudo vem dos tokens.

## Por resolver

- Paleta de dados (equipas, zonas, eventos) para gráficos e campo.
- Nome e logótipo comuns, se o Louis os quiser.
- Revisão ecrã a ecrã dos usos de azul nas apps (cerca de 280 ocorrências no total).
