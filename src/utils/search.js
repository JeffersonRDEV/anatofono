/**
 * search.js — busca global (sem acentos, sem diferenciar maiúsculas).
 * Indexa conteúdos, estruturas, glossário, flashcards, questões e anotações.
 */
import { conteudos, glossario, cartoes, questoes, materiais, sistemaPorId } from './dados.js';

export function normalizar(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

const blocos = (lista = []) => lista.map((b) => b.t).join(' ');

function construirIndice() {
  const itens = [];
  Object.values(conteudos).forEach((c) => {
    itens.push({
      categoria: 'Conteúdos',
      titulo: c.titulo,
      subtitulo: c.subtitulo,
      link: `/conteudo/${c.id}`,
      texto: [c.palavrasChave?.join(' '), blocos(c.introducao), blocos(c.conceito), blocos(c.funcoes), blocos(c.fonoaudiologia), c.resumo?.join(' ')].join(' '),
    });
    c.estruturas?.forEach((e) => {
      itens.push({
        categoria: 'Estruturas anatômicas',
        titulo: e.nome,
        subtitulo: `${c.titulo} · ${e.grupo}`,
        link: `/conteudo/${c.id}?e=${e.id}`,
        texto: [e.localizacao, e.funcao, e.caracteristicas, e.relacoes, e.dica].join(' '),
      });
    });
  });
  glossario.forEach((g) => {
    itens.push({ categoria: 'Glossário', titulo: g.termo, subtitulo: g.categoria, link: `/glossario?q=${encodeURIComponent(g.termo)}`, texto: `${g.definicao} ${g.exemplo} ${g.aplicacao}` });
  });
  cartoes.forEach((f) => {
    itens.push({ categoria: 'Flashcards', titulo: f.frente, subtitulo: sistemaPorId(f.sistema)?.titulo, link: `/flashcards?s=${f.sistema}`, texto: f.verso });
  });
  questoes.forEach((q) => {
    itens.push({ categoria: 'Questões', titulo: q.enunciado, subtitulo: `${sistemaPorId(q.sistema)?.titulo} · ${q.assunto}`, link: `/simulados?s=${q.sistema}`, texto: q.explicacao });
  });
  materiais.anotacoes.forEach((a) => {
    itens.push({ categoria: 'Roteiros, lousas e minhas anotações', titulo: a.titulo, subtitulo: a.sistemas.map((x) => sistemaPorId(x)?.titulo).join(' · '), link: `/conteudo/${a.sistemas[0]}?sec=materiais`, texto: [...a.transcricao, ...(a.notas ?? [])].join(' ') });
  });
  return itens.map((i) => ({ ...i, _titulo: normalizar(i.titulo), _texto: normalizar(`${i.subtitulo ?? ''} ${i.texto}`) }));
}

let indice = null;

/** Retorna resultados ordenados por relevância. */
export function buscar(consulta, limite = 60) {
  const termos = normalizar(consulta).split(/\s+/).filter((t) => t.length > 1);
  if (!termos.length) return [];
  indice ??= construirIndice();
  const resultados = [];
  for (const item of indice) {
    let pontos = 0;
    let todos = true;
    for (const t of termos) {
      const noTitulo = item._titulo.includes(t);
      const noTexto = item._texto.includes(t);
      if (!noTitulo && !noTexto) { todos = false; break; }
      if (item._titulo === t) pontos += 20;
      else if (item._titulo.startsWith(t)) pontos += 10;
      else if (noTitulo) pontos += 6;
      if (noTexto) pontos += 1;
    }
    if (todos) {
      if (item.categoria === 'Conteúdos') pontos += 3;
      if (item.categoria === 'Estruturas anatômicas') pontos += 2;
      resultados.push({ ...item, pontos });
    }
  }
  return resultados.sort((a, b) => b.pontos - a.pontos).slice(0, limite);
}
