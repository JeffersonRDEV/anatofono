/** Favoritos, progresso, observações e histórico — tudo salvo no navegador. */
import { Link } from 'react-router-dom';
import { Star, CheckCircle2, Bookmark, NotebookPen, History, Trash2, TrendingUp } from 'lucide-react';
import { CabecalhoPagina, Barra } from '../components/Ui.jsx';
import Icone from '../components/Icone.jsx';
import { conteudos, sistemasDisponiveis, sistemaPorId } from '../utils/dados.js';
import { usePersistente, apagarTudo } from '../utils/storage.js';
import { useProgresso } from '../utils/progresso.js';

function ListaLinks({ ids, vazio }) {
  const validos = ids.filter((id) => conteudos[id]);
  if (!validos.length) return <p className="texto-suave">{vazio}</p>;
  return <ul className="lista-simples">{validos.map((id) => <li key={id}><Link to={`/conteudo/${id}`}>{conteudos[id].titulo}</Link></li>)}</ul>;
}

export default function Favoritos() {
  const [favoritos] = usePersistente('favoritos', []);
  const [revisar] = usePersistente('revisar', []);
  const [recentes] = usePersistente('recentes', []);
  const [notas] = usePersistente('notas', {});
  const { porSistema, geral, concluidos } = useProgresso();

  function zerar() {
    if (window.confirm('Apagar todo o progresso, favoritos, observações e histórico salvos neste navegador? Essa ação não pode ser desfeita.')) apagarTudo();
  }

  const notasValidas = Object.entries(notas).filter(([id, t]) => conteudos[id] && t.trim());

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Favoritos e progresso" descricao="Tudo fica salvo neste navegador e continua disponível quando você voltar." icone={Star}>
        <button className="btn btn-perigo btn-pequeno" onClick={zerar}><Trash2 size={16} /> Apagar progresso</button>
      </CabecalhoPagina>

      <section className="card bloco">
        <h2><TrendingUp size={20} aria-hidden="true" /> Progresso por sistema — geral {geral}%</h2>
        <ul className="lista-progresso">
          {sistemasDisponiveis.map((s) => (
            <li key={s.id}>
              <Link to={`/conteudo/${s.id}`}><Icone nome={s.icone} size={18} style={{ color: s.cor }} /> {s.titulo}</Link>
              <Barra valor={porSistema[s.id].pct} rotulo={s.titulo} />
              <small>{porSistema[s.id].concluido ? 'Concluído' : `${porSistema[s.id].feitos}/${porSistema[s.id].total} estruturas do roteiro prático`}</small>
            </li>
          ))}
        </ul>
      </section>

      <div className="grade-3">
        <section className="card bloco"><h2><Star size={18} /> Favoritos</h2><ListaLinks ids={favoritos} vazio="Nenhum favorito ainda." /></section>
        <section className="card bloco"><h2><Bookmark size={18} /> Salvos para revisar</h2><ListaLinks ids={revisar} vazio="Nada salvo para revisar." /></section>
        <section className="card bloco"><h2><CheckCircle2 size={18} /> Concluídos</h2><ListaLinks ids={concluidos} vazio="Nenhum conteúdo concluído." /></section>
      </div>

      <div className="grade-2">
        <section className="card bloco">
          <h2><History size={18} /> Últimos estudados</h2>
          {recentes.filter((r) => conteudos[r.id]).length === 0 ? <p className="texto-suave">Nada por aqui ainda.</p> : (
            <ul className="lista-simples">
              {recentes.filter((r) => conteudos[r.id]).map((r) => <li key={r.id}><Link to={`/conteudo/${r.id}`}>{conteudos[r.id].titulo}</Link><small>{new Date(r.ts).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small></li>)}
            </ul>
          )}
        </section>
        <section className="card bloco">
          <h2><NotebookPen size={18} /> Minhas observações</h2>
          {notasValidas.length === 0 ? <p className="texto-suave">Escreva observações no fim de cada página de conteúdo.</p> : (
            <ul className="lista-notas">
              {notasValidas.map(([id, t]) => (
                <li key={id}><Link to={`/conteudo/${id}?sec=notas`}>{sistemaPorId(id)?.titulo}</Link><p>{t}</p></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
