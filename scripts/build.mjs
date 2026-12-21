// Gera dist/ a partir de tokens/tokens.json. Sem dependências.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8"));

// 1. Achatar: { "color.green.400": "#34CF72", ... }
const flat = {};
(function walk(node, path) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) flat[[...path, k].join(".")] = v.$value;
    else if (v && typeof v === "object") walk(v, [...path, k]);
  }
})(tokens, []);

const varName = (p) => "--fds-" + p.replace(/^size\./, "").replace(/\./g, "-");
const asCss = (v) => v.replace(/\{([^}]+)\}/g, (_, p) => {
  if (!(p in flat)) throw new Error("Referência desconhecida: " + p);
  return `var(${varName(p)})`;
});
const resolve = (v) => v.replace(/\{([^}]+)\}/g, (_, p) => resolve(flat[p]));

// 2. tokens.css: variáveis CSS para qualquer app
const head = "/* GERADO por scripts/build.mjs a partir de tokens/tokens.json. Não editar à mão. */\n";
writeFileSync(join(root, "dist/tokens.css"),
  head + ":root {\n  color-scheme: dark;\n" +
  Object.entries(flat).map(([p, v]) => `  ${varName(p)}: ${asCss(v)};`).join("\n") + "\n}\n");

// 3. theme.css: tema do Tailwind v4. Os nomes fa-* já usados nas apps mantêm-se.
const tw = {
  "--font-sans": "font.sans", "--font-display": "font.display", "--font-mono": "font.mono",
  "--color-fa-app": "bg.app", "--color-fa-bar": "bg.bar", "--color-fa-panel": "bg.panel",
  "--color-fa-card": "bg.card", "--color-fa-field": "bg.field", "--color-fa-ctl": "bg.control",
  "--color-fa-raise": "bg.raised", "--color-fa-hover": "bg.hover", "--color-fa-sel": "bg.selected",
  "--color-fa-badge": "bg.badge",
  "--color-fa-line": "border.subtle", "--color-fa-line2": "border.default", "--color-fa-line3": "border.strong",
  "--color-fa-line-accent": "border.accent",
  "--color-fa-text": "text.primary", "--color-fa-text2": "text.secondary",
  "--color-fa-mute": "text.muted", "--color-fa-mute2": "text.faint",
  "--color-fa-on-accent": "text.on-accent",
  "--color-fa-accent": "accent.default", "--color-fa-accent-bright": "accent.bright",
  "--color-fa-accent-solid": "accent.solid", "--color-fa-accent-soft": "accent.soft",
  "--color-fa-danger": "status.danger", "--color-fa-warn": "status.warning", "--color-fa-info": "status.info",
  "--color-fa-gold": "status.gold", "--color-fa-team": "status.team",
  "--shadow-glow-sm": "glow.sm", "--shadow-glow-md": "glow.md", "--shadow-glow-lg": "glow.lg",
  "--shadow-focus": "glow.focus",
  "--shadow-elev-1": "elevation.1", "--shadow-elev-2": "elevation.2", "--shadow-elev-3": "elevation.3",
  "--text-shadow-glow": "glow.text",
  "--ease-fa": "motion.ease.out",
};
for (const k of Object.keys(flat).filter((p) => p.startsWith("color.green."))) tw["--color-brand-" + k.split(".")[2]] = k;
writeFileSync(join(root, "dist/theme.css"),
  head + '@import "./tokens.css";\n\n@theme {\n' +
  Object.entries(tw).map(([n, p]) => `  ${n}: ${resolve(flat[p])};`).join("\n") + "\n}\n");

// 4. compat.css: opcional. Faz as classes slate-* e emerald-* antigas seguirem a nova paleta
//    enquanto cada app não é revista ecrã a ecrã.
const n = (s) => flat["color.neutral." + s], g = (s) => flat["color.green." + s];
const slate = { 50: n(50), 100: n(100), 200: n(200), 300: n(300), 400: n(350), 500: n(500), 600: n(600), 700: n(700), 750: n(750), 800: n(800), 850: n(850), 900: n(900), 950: n(950) };
// 750 e 850 não existem no Tailwind mas são usados nas apps; sem valor, o Tailwind ignora a classe.
const em = { 50: g(50), 100: g(100), 200: g(200), 300: g(300), 400: g(400), 500: g(500), 600: g(600), 700: g(700), 800: g(800), 900: g(900), 950: g(950) };
writeFileSync(join(root, "dist/compat.css"),
  head + "@theme {\n" +
  Object.entries(slate).map(([s, v]) => `  --color-slate-${s}: ${v};`).join("\n") + "\n" +
  ["emerald", "green"].flatMap((c) => Object.entries(em).map(([s, v]) => `  --color-${c}-${s}: ${v};`)).join("\n") + "\n}\n");

writeFileSync(join(root, "dist/tokens.json"), JSON.stringify(Object.fromEntries(Object.entries(flat).map(([p, v]) => [p, resolve(v)])), null, 2) + "\n");
writeFileSync(join(root, "dist/components.css"), head + readFileSync(join(root, "src/components.css"), "utf8"));

// 5. Página de pré-visualização num só ficheiro
const inline = ["tokens.css", "components.css"].map((f) => readFileSync(join(root, "dist", f), "utf8")).join("\n");
writeFileSync(join(root, "dist/preview.html"),
  readFileSync(join(root, "preview/index.html"), "utf8").replace("/*__FDS_CSS__*/", inline));

// 6. Contraste (WCAG) das combinações que o sistema promete
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [["text.primary", "bg.app"], ["text.secondary", "bg.card"], ["text.muted", "bg.card"], ["text.faint", "bg.raised"], ["text.accent", "bg.card"], ["text.on-accent", "accent.solid"], ["status.danger", "bg.card"], ["status.warning", "bg.card"], ["status.info", "bg.card"]];
let bad = 0;
for (const [f, b] of pairs) { const r = ratio(resolve(flat[f]), resolve(flat[b])); if (r < 4.5) bad++; console.log(`${r < 4.5 ? "FALHA" : "ok   "} ${r.toFixed(2)}  ${f} sobre ${b}`); }
if (bad) process.exit(1);
console.log(`dist/ gerado: ${Object.keys(flat).length} tokens`);
