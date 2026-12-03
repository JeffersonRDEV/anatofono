/** Resultados da busca global, agrupados por categoria e ordenados por relevância. */
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CabecalhoPagina, Vazio } from '../components/Ui.jsx';
import { buscar } from '../utils/search.js';

export default function Busca() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const resultados = buscar(q);
  const grupos = resultados.reduce((m, r) => ({ ...m, [r.categoria]: [...(m[r.categoria] ?? []), r] }), {});
  const ordemGrupos = Object.keys(grupos).sort((a, b) => grupos[b][0].pontos - grupos[a][0].pontos);

  return (
    <div className="pagina">
      <CabecalhoPagina titulo={q ? `Resultados para “${q}”` : 'Busca'} descricao={q ? `${resultados.length} resultado(s)` : 'Digite um termo na barra de busca no topo.'} icone={Search} />
      {q && resultados.length === 0 && (
        <Vazio titulo="Nada encontrado" icone={Search}><p>Tente outra palavra (a busca ignora acentos): por exemplo “carina”, “piloro”, “epiglote”, “hilo”.</p></Vazio>
      )}
      {ordemGrupos.map((g) => (
        <section key={g} className="grupo-busca">
          <h2>{g} <small>({grupos[g].length})</small></h2>
          <ul className="resultados">
            {grupos[g].map((r, i) => (
              <li key={i}>
                <Link to={r.link} className="card resultado-item">
                  <strong>{r.titulo}</strong>
                  {r.subtitulo && <small>{r.subtitulo}</small>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
