// Gera a linha do tempo do projeto a partir do git: uma seção por versão (tag vX.Y.Z),
// com data, commits e tamanho da mudança. Saídas: docs/linha-do-tempo.md e .json.
// Uso: npm run timeline [-- --titulo "resumo da versão que está sendo fechada"]
// Rode antes do commit da versão: a lista da versão nova não inclui o próprio commit que a publica.
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const remote = git("remote", "get-url", "origin").replace(/\.git$/, "").replace(/^git@github.com:/, "https://github.com/");
const EMPTY_TREE = git("hash-object", "-t", "tree", "/dev/null");

const tags = git("tag", "--list", "v[0-9]*.[0-9]*.[0-9]*", "--sort=v:refname").split("\n").filter(Boolean);
const head = git("rev-parse", "HEAD");
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const argTitulo = process.argv.includes("--titulo") ? process.argv[process.argv.indexOf("--titulo") + 1] : null;

const stats = (from, to) => {
  const s = git("diff", "--shortstat", from, to);
  const n = (re) => Number(s.match(re)?.[1] ?? 0);
  return { arquivos: n(/(\d+) file/), adicoes: n(/(\d+) insertion/), remocoes: n(/(\d+) deletion/) };
};
const commitsBetween = (from, to) =>
  git("log", "--reverse", "--format=%H%x09%h%x09%aI%x09%s", from ? `${from}..${to}` : to)
    .split("\n").filter(Boolean)
    .map((l) => { const [full, curto, data, assunto] = l.split("\t"); return { hash: curto, data, assunto }; });

const versoes = [];
let anterior = null;
for (const tag of tags) {
  const commit = git("rev-list", "-n", "1", tag);
  const titulo = git("tag", "-l", "--format=%(contents:subject)", tag).replace(/^v[\d.]+ · /, "");
  versoes.push({
    versao: tag, data: git("show", "-s", "--format=%aI", commit), commit: commit.slice(0, 7), titulo,
    ...stats(anterior ?? EMPTY_TREE, commit), commits: commitsBetween(anterior, commit),
  });
  anterior = commit;
}
// Commits depois da última tag: versão em andamento (ou a versão do package.json, se já for a próxima).
const pendentes = anterior && anterior !== head ? commitsBetween(anterior, head) : [];
if (pendentes.length) {
  versoes.push({
    versao: `v${pkg.version}`, data: git("show", "-s", "--format=%aI", head), commit: head.slice(0, 7),
    titulo: argTitulo ?? "em andamento (ainda sem tag)", ...stats(anterior, head), commits: pendentes,
  });
}

const dia = (iso) => iso.slice(0, 10);
const hora = (iso) => iso.slice(0, 16).replace("T", " ");
const total = versoes.reduce((t, v) => ({ commits: t.commits + v.commits.length, adicoes: t.adicoes + v.adicoes, remocoes: t.remocoes + v.remocoes }), { commits: 0, adicoes: 0, remocoes: 0 });

let md = `# Linha do tempo\n\n> Gerado por \`npm run timeline\` a partir do git. Não edite à mão: rode o script depois de criar a tag de uma versão nova.\n> As datas são as dos commits. Os números de arquivos e linhas comparam cada versão com a anterior.\n\n`;
md += `**${versoes.length} versões · ${total.commits} commits · +${total.adicoes} / −${total.remocoes} linhas**\n\n`;
md += `| Versão | Data | Commits | Arquivos | + linhas | − linhas | O que entrou |\n|---|---|---|---|---|---|---|\n`;
for (const v of [...versoes].reverse())
  md += `| [\`${v.versao}\`](${remote}/releases/tag/${v.versao}) | ${dia(v.data)} | ${v.commits.length} | ${v.arquivos} | ${v.adicoes} | ${v.remocoes} | ${v.titulo} |\n`;
md += `\n`;
for (const v of [...versoes].reverse()) {
  md += `## ${v.versao} · ${dia(v.data)}\n\n${v.titulo}. Commit final: [\`${v.commit}\`](${remote}/commit/${v.commit}).\n\n`;
  md += `| Quando | Commit | O que mudou |\n|---|---|---|\n`;
  for (const c of [...v.commits].reverse()) md += `| ${hora(c.data)} | [\`${c.hash}\`](${remote}/commit/${c.hash}) | ${c.assunto.replace(/\|/g, "\\|")} |\n`;
  md += `\n`;
}
writeFileSync("docs/linha-do-tempo.md", md);
writeFileSync("docs/linha-do-tempo.json", JSON.stringify({ repositorio: remote, total, versoes }, null, 2) + "\n");
console.log(`ok  ${versoes.length} versões, ${total.commits} commits -> docs/linha-do-tempo.md e .json`);
