/**
 * Atlas sobre as ilustrações realistas dos slides (src/data/atlas.json).
 * Cada marcador numerado fica em x/y (%) sobre a imagem. Estruturas repetidas
 * (ex.: duas cúspides) compartilham o mesmo número.
 */
import { arquivo, estruturaPorId } from '../utils/dados.js';

export function numerosDoAtlas(atlas) {
  const ordem = [];
  atlas.pontos.forEach((p) => { if (!ordem.includes(p.ref)) ordem.push(p.ref); });
  return ordem;
}

export default function AtlasImagem({ atlas, selecionado, erro, onSelecionar, ocultarNumeros = false }) {
  const ordem = numerosDoAtlas(atlas);
  return (
    <div className="atlas-img">
      <img src={arquivo(atlas.imagem)} alt={atlas.titulo} />
      {atlas.pontos.map((p, i) => {
        const n = ordem.indexOf(p.ref) + 1;
        const nome = estruturaPorId(p.ref, atlas.sistema)?.nome ?? p.ref;
        return (
          <button
            key={i}
            className={`atlas-pino ${selecionado === p.ref ? 'ativo' : ''} ${erro === p.ref ? 'erro' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            onClick={() => onSelecionar(p.ref)}
            aria-label={ocultarNumeros ? `Marcador ${i + 1}` : `${n}. ${nome}`}
            title={ocultarNumeros ? undefined : nome}
          >
            {ocultarNumeros ? '' : n}
          </button>
        );
      })}
    </div>
  );
}
