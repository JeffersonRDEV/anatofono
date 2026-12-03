/** Glossário anatômico — termos em src/data/glossario.json. */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookA, Search } from 'lucide-react';
import { CabecalhoPagina, Vazio } from '../components/Ui.jsx';
import { glossario } from '../utils/dados.js';
import { normalizar } from '../utils/search.js';

export default function Glossario() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  useEffect(() => { setQ(params.get('q') ?? ''); }, [params]);
  const [cat, setCat] = useState('Todas');
  const categorias = ['Todas', ...new Set(glossario.map((g) => g.categoria))];
  const n = normalizar(q);
  const lista = glossario.filter((g) => (cat === 'Todas' || g.categoria === cat) && (!n || normalizar(`${g.termo} ${g.definicao}`).includes(n)));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Glossário anatômico" descricao={`${glossario.length} termos com definição, exemplo e aplicação.`} icone={BookA} />
      <div className="campo-busca">
        <Search size={18} aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar termo… (ex.: sagital, hilo, glote)" aria-label="Pesquisar no glossário" />
      </div>
      <div className="filtros">
        {categorias.map((c) => <button key={c} className={`chip ${cat === c ? 'ativo' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      {lista.length === 0 ? <Vazio titulo="Nenhum termo encontrado" icone={BookA} /> : (
        <dl className="grade-glossario">
          {lista.map((g) => (
            <div key={g.termo} className="card termo">
              <dt><span>{g.termo}</span><small className="tag">{g.categoria}</small></dt>
              <dd>
                <p>{g.definicao}</p>
                <p><strong>Exemplo:</strong> {g.exemplo}</p>
                <p><strong>Aplicação:</strong> {g.aplicacao}</p>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
