/** Mapas mentais — árvores definidas em src/data/mapas.json. */
import { useSearchParams } from 'react-router-dom';
import { Network } from 'lucide-react';
import MapaMental from '../components/MapaMental.jsx';
import { CabecalhoPagina } from '../components/Ui.jsx';
import { mapas, sistemaPorId } from '../utils/dados.js';

export default function MapasMentais() {
  const [params, setParams] = useSearchParams();
  const id = params.get('m') ?? mapas[0].id;
  const mapa = mapas.find((m) => m.id === id) ?? mapas[0];

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Mapas mentais" descricao="Visualize as relações entre os conceitos. Clique em um ramo para recolher ou expandir." icone={Network} />
      <div className="filtros">
        {mapas.map((m) => (
          <button key={m.id} className={`chip ${m.id === mapa.id ? 'ativo' : ''}`} onClick={() => setParams({ m: m.id }, { replace: true })}>{m.titulo}</button>
        ))}
      </div>
      <div className="card bloco">
        <MapaMental key={mapa.id} mapa={mapa} cor={sistemaPorId(mapa.sistema)?.cor} />
      </div>
    </div>
  );
}
