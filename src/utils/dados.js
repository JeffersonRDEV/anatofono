/**
 * dados.js — carrega todos os arquivos JSON da pasta src/data.
 *
 * Para adicionar um novo sistema: crie src/data/conteudos/<id>.json (copie um
 * existente como modelo) e marque o sistema como "disponivel" em sistemas.json.
 * Este arquivo encontra os conteúdos automaticamente — não precisa editá-lo.
 */
import sistemasJson from '../data/sistemas.json';
import questoesJson from '../data/questoes.json';
import flashcardsJson from '../data/flashcards.json';
import glossarioJson from '../data/glossario.json';
import mapasJson from '../data/mapas.json';
import diagramasJson from '../data/diagramas.json';
import materiaisJson from '../data/materiais.json';
import calendarioJson from '../data/calendario.json';
import imagensJson from '../data/imagens.json';
import atlasJson from '../data/atlas.json';

const modulos = import.meta.glob('../data/conteudos/*.json', { eager: true });

export const conteudos = Object.fromEntries(
  Object.values(modulos).map((m) => {
    const c = m.default ?? m;
    return [c.id, c];
  }),
);

export const sistemas = [...sistemasJson.sistemas]
  .sort((a, b) => a.ordem - b.ordem)
  .map((s) => ({ ...s, disponivel: s.status === 'disponivel' && Boolean(conteudos[s.id]) }));

export const sistemasDisponiveis = sistemas.filter((s) => s.disponivel);
export const questoes = questoesJson.questoes;
export const cartoes = flashcardsJson.cartoes;
export const glossario = [...glossarioJson.termos].sort((a, b) => a.termo.localeCompare(b.termo, 'pt-BR'));
export const mapas = mapasJson.mapas;
export const diagramas = diagramasJson.diagramas;
export const materiais = materiaisJson;
export const eventosFixos = calendarioJson.eventos;
export const avisos = calendarioJson.avisos ?? [];
export const imagens = imagensJson.imagens;
export const atlas = atlasJson.atlas;

/** Imagens dos slides de um sistema. */
export function imagensDoSistema(id) {
  return imagens.filter((i) => i.sistema === id);
}

/** Imagens dos slides em que uma estrutura aparece. */
export function imagensDaEstrutura(idEstrutura, sistemaId) {
  return imagens.filter((i) => i.estruturas.includes(idEstrutura) && (!sistemaId || i.sistema === sistemaId));
}

/** Imagens/anotações ligadas a um sistema (campo "sistemas" em materiais.json). */
export function materiaisDoSistema(id) {
  return materiaisJson.anotacoes.filter((a) => a.sistemas?.includes(id));
}

export function sistemaPorId(id) {
  return sistemas.find((s) => s.id === id);
}

/** Procura uma estrutura pelo id em todos os conteúdos (ou nos extras dos diagramas). */
export function estruturaPorId(id, sistemaId) {
  const ordem = sistemaId ? [conteudos[sistemaId], ...Object.values(conteudos)] : Object.values(conteudos);
  for (const c of ordem) {
    const e = c?.estruturas?.find((x) => x.id === id);
    if (e) return { ...e, sistema: c.id };
  }
  const extra = diagramasJson.estruturasExtras?.[id];
  return extra ? { id, fonte: 'complemento', ...extra, sistema: sistemaId } : null;
}

export function itensChecklist(sistemaId) {
  const c = conteudos[sistemaId];
  if (!c?.roteiroPratica) return [];
  return c.roteiroPratica.flatMap((g) => g.itens.map((item) => ({ grupo: g.grupo, item })));
}

/** URL de arquivo em /public respeitando o "base" do Vite. */
export function arquivo(caminho) {
  return `${import.meta.env.BASE_URL}${caminho}`;
}

export const FONTES = {
  slide: { rotulo: 'Slide da aula', curto: 'Slide' },
  lousa: { rotulo: 'Roteiro impresso / lousa', curto: 'Roteiro' },
  caderno: { rotulo: 'Minha anotação', curto: 'Minha anotação' },
  complemento: { rotulo: 'Complemento (pesquisa)', curto: 'Complemento' },
};
