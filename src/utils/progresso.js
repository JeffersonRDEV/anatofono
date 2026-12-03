/**
 * progresso.js — calcula o progresso de estudo a partir do que está salvo.
 * Regra: conteúdo marcado como concluído = 100%. Caso contrário, o progresso
 * é a porcentagem de itens do roteiro prático já identificados.
 */
import { usePersistente, chaveChecklist } from './storage.js';
import { sistemasDisponiveis, conteudos } from './dados.js';

export function useProgresso() {
  const [concluidos] = usePersistente('concluidos', []);
  const [checklist] = usePersistente('checklist', {});

  const porSistema = Object.fromEntries(
    sistemasDisponiveis.map((s) => {
      const grupos = conteudos[s.id]?.roteiroPratica ?? [];
      const total = grupos.reduce((n, g) => n + g.itens.length, 0);
      const feitos = grupos.reduce(
        (n, g) => n + g.itens.filter((i) => checklist[chaveChecklist(s.id, g.grupo, i)]).length,
        0,
      );
      const concluido = concluidos.includes(s.id);
      const pct = concluido ? 100 : total ? Math.round((feitos / total) * 100) : 0;
      return [s.id, { total, feitos, concluido, pct }];
    }),
  );

  const valores = Object.values(porSistema);
  const geral = valores.length ? Math.round(valores.reduce((n, v) => n + v.pct, 0) / valores.length) : 0;
  return { porSistema, geral, concluidos };
}
