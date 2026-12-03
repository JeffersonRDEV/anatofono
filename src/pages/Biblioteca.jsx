import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Library, Clock, ArrowLeft } from 'lucide-react';
import ContentCard from '../components/ContentCard.jsx';
import Icone from '../components/Icone.jsx';
import { CabecalhoPagina, Alerta } from '../components/Ui.jsx';
import { sistemas, sistemaPorId } from '../utils/dados.js';
import { usePersistente } from '../utils/storage.js';
import { useProgresso } from '../utils/progresso.js';

/** Página de uma categoria que ainda não recebeu material de aula. */
function Aguardando({ sistema }) {
  return (
    <div className="pagina">
      <Link to="/biblioteca" className="voltar"><ArrowLeft size={16} /> Biblioteca</Link>
      <CabecalhoPagina titulo={sistema.titulo} descricao={sistema.descricao} />
      <div className="card bloco aguardando-bloco">
        <span className="card-sistema-icone grande" style={{ '--cor': sistema.cor }}><Icone nome={sistema.icone} size={34} /></span>
        <h2><Clock size={20} aria-hidden="true" /> Aguardando material de aula</h2>
        <p>
          Esta categoria ainda não tem slides ou anotações enviados. Para não apresentar conteúdo sem base nas suas aulas,
          ela será preenchida quando o material chegar.
        </p>
        {sistema.roteiro && <Alerta tipo="dica" titulo="Material relacionado">{sistema.roteiro}</Alerta>}
        {sistema.topicos?.length > 0 && (
          <>
            <h3>Tópicos previstos</h3>
            <ul className="lista-topicos">{sistema.topicos.map((t) => <li key={t}>{t}</li>)}</ul>
          </>
        )}
        <Alerta tipo="info" titulo="Como liberar esta página">
          Envie os slides/anotações desta aula. O conteúdo será criado em <code>src/data/conteudos/{sistema.id}.json</code> e o
          status em <code>src/data/sistemas.json</code> mudará para <code>"disponivel"</code>.
        </Alerta>
      </div>
    </div>
  );
}

export default function Biblioteca() {
  const { id } = useParams();
  const [filtro, setFiltro] = useState('todos');
  const [favoritos] = usePersistente('favoritos', []);
  const { porSistema } = useProgresso();

  const s = id ? sistemaPorId(id) : null;
  if (s && !s.disponivel) return <Aguardando sistema={s} />;

  const lista = sistemas.filter((x) => filtro === 'todos' || (filtro === 'disponiveis' ? x.disponivel : !x.disponivel));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Biblioteca de conteúdos" descricao="As 15 categorias de Anatomia Humana. As liberadas já têm o conteúdo dos seus roteiros e anotações." icone={Library} />
      <div className="filtros" role="tablist" aria-label="Filtrar categorias">
        {[['todos', `Todas (${sistemas.length})`], ['disponiveis', `Com conteúdo (${sistemas.filter((x) => x.disponivel).length})`], ['aguardando', 'Aguardando material']].map(([k, r]) => (
          <button key={k} role="tab" aria-selected={filtro === k} className={`chip ${filtro === k ? 'ativo' : ''}`} onClick={() => setFiltro(k)}>{r}</button>
        ))}
      </div>
      <div className="grade-cards">
        {lista.map((x) => <ContentCard key={x.id} sistema={x} progresso={porSistema[x.id]} favorito={favoritos.includes(x.id)} />)}
      </div>
    </div>
  );
}
