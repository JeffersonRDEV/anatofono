/**
 * storage.js — salva preferências e progresso no navegador (localStorage).
 *
 * Tudo fica com o prefixo "anatofono:". Para zerar o progresso, use o botão
 * "Apagar progresso" na página Progresso ou limpe os dados do site no navegador.
 *
 * Chaves usadas:
 *  nome          — nome do estudante exibido no Dashboard
 *  tema          — 'claro' | 'escuro'
 *  favoritos     — ids de conteúdos favoritados
 *  concluidos    — ids de conteúdos marcados como concluídos
 *  revisar       — ids de conteúdos salvos para revisar
 *  recentes      — [{ id, ts }] últimos conteúdos abertos
 *  notas         — { idConteudo: texto } observações pessoais
 *  checklist     — { "sistema::grupo::item": true } roteiro prático
 *  flashcards    — { idCartao: 'aprendido' | 'revisar' }
 *  simulados     — histórico [{ data, filtros, acertos, total }]
 *  eventos       — eventos pessoais do calendário [{ data, titulo }]
 */
import { useCallback, useSyncExternalStore } from 'react';

const PREFIXO = 'anatofono:';
const cache = new Map();
const ouvintes = new Set();

function ler(chave, padrao) {
  try {
    const bruto = localStorage.getItem(PREFIXO + chave);
    return bruto === null ? padrao : JSON.parse(bruto);
  } catch {
    return padrao;
  }
}

function snapshot(chave, padrao) {
  if (!cache.has(chave)) cache.set(chave, ler(chave, padrao));
  return cache.get(chave);
}

export function gravar(chave, valor) {
  cache.set(chave, valor);
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
  } catch {
    /* navegador sem armazenamento: o valor fica só na memória desta aba */
  }
  ouvintes.forEach((fn) => fn());
}

function inscrever(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

/** Hook que funciona como useState, mas persiste no navegador. */
export function usePersistente(chave, padrao) {
  const valor = useSyncExternalStore(inscrever, () => snapshot(chave, padrao));
  const definir = useCallback(
    (novo) => {
      const atual = snapshot(chave, padrao);
      gravar(chave, typeof novo === 'function' ? novo(atual) : novo);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chave],
  );
  return [valor, definir];
}

/** Lista de ids com alternância (favoritos, concluídos, revisar). */
export function useListaIds(chave) {
  const [lista, setLista] = usePersistente(chave, []);
  const tem = useCallback((id) => lista.includes(id), [lista]);
  const alternar = useCallback(
    (id) => setLista((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])),
    [setLista],
  );
  return { lista, tem, alternar };
}

export function registrarRecente(id) {
  const atual = snapshot('recentes', []);
  const novo = [{ id, ts: Date.now() }, ...atual.filter((r) => r.id !== id)].slice(0, 8);
  gravar('recentes', novo);
}

export function chaveChecklist(sistema, grupo, item) {
  return `${sistema}::${grupo}::${item}`;
}

export function apagarTudo() {
  const chaves = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIXO)) chaves.push(k);
    }
    chaves.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignora */
  }
  const tema = cache.get('tema');
  cache.clear();
  if (tema) gravar('tema', tema);
  ouvintes.forEach((fn) => fn());
}
