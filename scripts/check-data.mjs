/**
 * Verifica se os arquivos de dados estão consistentes.
 * Uso: npm run check-data
 * Aponta JSON inválido, questões mal formadas, referências quebradas
 * (sistema inexistente, estrutura de diagrama inexistente, arquivos ausentes).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dados = join(raiz, 'src', 'data');
const erros = [];
const ler = (p) => {
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { erros.push(`JSON inválido: ${p} — ${e.message}`); return null; }
};

const conteudos = {};
for (const f of readdirSync(join(dados, 'conteudos'))) {
  const c = ler(join(dados, 'conteudos', f));
  if (!c) continue;
  conteudos[c.id] = c;
  if (`${c.id}.json` !== f) erros.push(`${f}: o "id" (${c.id}) deve ser igual ao nome do arquivo.`);
  if (c.roteiroPdf && !existsSync(join(raiz, 'public', c.roteiroPdf))) erros.push(`${f}: PDF não encontrado em public/${c.roteiroPdf}`);
  c.fotos?.forEach((ft) => !existsSync(join(raiz, 'public', ft)) && erros.push(`${f}: foto não encontrada public/${ft}`));
}

const sistemas = ler(join(dados, 'sistemas.json'))?.sistemas ?? [];
sistemas.forEach((s) => s.status === 'disponivel' && !conteudos[s.id] && erros.push(`sistemas.json: "${s.id}" está disponível mas falta conteudos/${s.id}.json`));

const questoes = ler(join(dados, 'questoes.json'))?.questoes ?? [];
const ids = new Set();
questoes.forEach((q) => {
  if (ids.has(q.id)) erros.push(`questoes.json: id repetido ${q.id}`);
  ids.add(q.id);
  if (q.alternativas?.length !== 5) erros.push(`questão ${q.id}: precisa de 5 alternativas`);
  if (q.justificativas?.length !== q.alternativas?.length) erros.push(`questão ${q.id}: justificativas devem ter o mesmo número de alternativas`);
  if (!(q.correta >= 0 && q.correta < 5)) erros.push(`questão ${q.id}: "correta" deve ser 0 a 4`);
  if (!conteudos[q.sistema]) erros.push(`questão ${q.id}: sistema "${q.sistema}" sem conteúdo`);
});

(ler(join(dados, 'flashcards.json'))?.cartoes ?? []).forEach((c) => !conteudos[c.sistema] && erros.push(`flashcard ${c.id}: sistema "${c.sistema}" sem conteúdo`));

const diag = ler(join(dados, 'diagramas.json'));
diag?.diagramas.forEach((d) => d.elementos.forEach((el) => {
  const existe = Object.values(conteudos).some((c) => c.estruturas?.some((e) => e.id === el.ref)) || diag.estruturasExtras?.[el.ref];
  if (!existe) erros.push(`diagrama ${d.id}: ref "${el.ref}" não existe em nenhuma estrutura`);
}));

const ims = ler(join(dados, 'imagens.json'));
ims?.imagens.forEach((i) => {
  if (!existsSync(join(raiz, 'public', i.arquivo))) erros.push(`imagens.json: arquivo ausente public/${i.arquivo}`);
  i.estruturas.forEach((e) => !Object.values(conteudos).some((c) => c.estruturas?.some((x) => x.id === e)) && erros.push(`imagens.json ${i.id}: estrutura "${e}" não existe`));
});

const atl = ler(join(dados, 'atlas.json'));
atl?.atlas.forEach((a) => {
  if (!existsSync(join(raiz, 'public', a.imagem))) erros.push(`atlas.json: imagem ausente public/${a.imagem}`);
  a.pontos.forEach((p) => {
    const existe = Object.values(conteudos).some((c) => c.estruturas?.some((x) => x.id === p.ref)) || diag?.estruturasExtras?.[p.ref];
    if (!existe) erros.push(`atlas ${a.id}: ref "${p.ref}" não existe`);
    if (!(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100)) erros.push(`atlas ${a.id}: posição fora de 0–100 em ${p.ref}`);
  });
});

const mat = ler(join(dados, 'materiais.json'));
mat?.slides.forEach((s) => !existsSync(join(raiz, 'public', s.arquivo)) && erros.push(`materiais: PDF ausente public/${s.arquivo}`));
mat?.anotacoes.forEach((a) => !existsSync(join(raiz, 'public', a.imagem)) && erros.push(`materiais: imagem ausente public/${a.imagem}`));

if (erros.length) {
  console.error(`✘ ${erros.length} problema(s):\n- ${erros.join('\n- ')}`);
  process.exit(1);
}
console.log(`✔ Dados OK — ${Object.keys(conteudos).length} conteúdos, ${questoes.length} questões, ${diag?.diagramas.length ?? 0} diagramas.`);
