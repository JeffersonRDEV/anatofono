import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

/** Nó recursivo do mapa mental (clique para recolher/expandir ramos). */
function No({ no, nivel }) {
  const [aberto, setAberto] = useState(true);
  const temFilhos = Boolean(no.filhos?.length);
  return (
    <li className={`mm-no nivel-${Math.min(nivel, 3)}`}>
      <div className="mm-caixa-wrap">
        {temFilhos ? (
          <button className="mm-caixa" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
            <span>{no.titulo}</span>
            <ChevronRight size={14} className={`mm-seta ${aberto ? 'aberta' : ''}`} aria-hidden="true" />
          </button>
        ) : (
          <span className="mm-caixa folha">{no.titulo}</span>
        )}
      </div>
      {temFilhos && aberto && (
        <ul className="mm-filhos">
          {no.filhos.map((f, i) => <No key={i} no={f} nivel={nivel + 1} />)}
        </ul>
      )}
    </li>
  );
}

export default function MapaMental({ mapa, cor }) {
  return (
    <div className="mapa-mental" style={{ '--cor-mapa': cor }}>
      <ul className="mm-raiz">
        <No no={mapa} nivel={0} />
      </ul>
    </div>
  );
}
