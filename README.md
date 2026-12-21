# futebol-design-system

Fonte da verdade do estilo das apps de futebol: tokens, tema do Tailwind e componentes base. As regras de uso estão em [DESIGN.md](DESIGN.md).

## Como está organizado

- `tokens/tokens.json`: o único ficheiro de valores que se edita (formato DTCG).
- `src/components.css`: componentes base, escritos só com tokens.
- `scripts/build.mjs`: gera `dist/` e verifica o contraste. Sem dependências.
- `dist/`: o que as apps consomem (fica no repositório para poder ser instalado direto do GitHub).
- `preview/index.html`: página de referência; `dist/preview.html` é a versão num só ficheiro.

## Mudar uma cor, um espaço ou um glow

1. Editar `tokens/tokens.json`.
2. `npm run build` (falha se algum texto ficar abaixo de 4,5:1).
3. Subir a versão em `package.json`, fazer commit e criar a tag `vX.Y.Z`.
4. Em cada app, subir a versão do pacote e publicar.

## Usar numa app (Vite + Tailwind v4)

```bash
npm install github:limitearrojado/futebol-design-system#v0.1.1
```

```css
/* src/index.css */
@import "tailwindcss";
@import "@limitearrojado/futebol-ds/theme.css";
@import "@limitearrojado/futebol-ds/components.css";
@import "@limitearrojado/futebol-ds/compat.css"; /* opcional, ver abaixo */
```

Apagar o bloco `@theme` local com as cores `fa-*`: passam a vir do pacote, com os mesmos nomes.

`compat.css` faz as classes `slate-*`, `emerald-*` e `green-*` do Tailwind seguirem a paleta nova. Serve para a primeira passagem; depois de cada app ser revista, tira-se.

Os tipos de letra carregam-se no `index.html` de cada app (Inter, Barlow Condensed, JetBrains Mono).

## O que se obtém

| Ficheiro | Conteúdo |
|---|---|
| `tokens.css` | Variáveis `--fds-*` em `:root` |
| `theme.css` | Tema Tailwind: `bg-fa-*`, `text-fa-*`, `brand-*`, `shadow-glow-*`, `text-shadow-glow`, `font-display` |
| `components.css` | Classes `fds-*` |
| `compat.css` | Remapeamento de `slate`, `emerald` e `green` |
| `tokens.json` | Valores resolvidos, para scripts e outras ferramentas |
