/**
 * Diagrama interativo em SVG. A geometria e as referências ficam em
 * src/data/diagramas.json; os textos de cada estrutura vêm de src/data/conteudos.
 */
export default function Diagrama({ diagrama, selecionado, onSelecionar, destacarErro, ocultarRotulos = false, cor = '#2563EB' }) {
  const refDe = (el) => el.ref;

  function teclado(e, ref) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelecionar(ref);
    }
  }

  return (
    <svg viewBox={diagrama.viewBox} className="diagrama" role="group" aria-label={diagrama.titulo} style={{ '--cor-diagrama': cor }}>
      {diagrama.decoracao?.map((d, i) =>
        d.tipo === 'texto' ? (
          <text key={i} x={d.x} y={d.y} textAnchor={d.ancora ?? 'start'} className={`diag-deco-texto ${d.classe ?? ''}`}>{d.texto}</text>
        ) : null,
      )}
      {diagrama.elementos.map((el, i) => {
        const ref = refDe(el);
        const ativo = selecionado === ref;
        const erro = destacarErro === ref;
        const Forma = el.forma;
        const classe = `diag-el diag-${el.estilo} ${ativo ? 'ativo' : ''} ${erro ? 'erro' : ''} ${el.tracejado ? 'tracejado' : ''}`;
        const largura = el.largura ?? 3;
        const comum = {
          className: classe,
          tabIndex: 0,
          role: 'button',
          'aria-label': el.rotulo?.texto ?? ref,
          'aria-pressed': ativo,
          onClick: () => onSelecionar(ref),
          onKeyDown: (e) => teclado(e, ref),
        };
        if (el.estilo === 'linha' || el.estilo === 'contorno') {
          return (
            <g key={i} {...comum} style={el.cor ? { '--cor-diagrama': el.cor, '--mix': '45%' } : undefined}>
              <Forma {...el.attrs} className="diag-hit" strokeWidth={Math.max(largura + 14, 16)} />
              <Forma {...el.attrs} className="diag-traco" strokeWidth={el.estilo === 'contorno' ? 2 : largura} />
            </g>
          );
        }
        return <Forma key={i} {...el.attrs} {...comum} style={el.cor ? { '--cor-diagrama': el.cor, '--mix': '45%' } : undefined} />;
      })}
      {diagrama.decoracao?.map((d, i) => (d.tipo === 'linhas' ? <path key={`l${i}`} d={d.d} className="diag-deco-linhas" /> : null))}
      {!ocultarRotulos &&
        diagrama.elementos.map((el, i) =>
          el.rotulo ? (
            <text key={`r${i}`} x={el.rotulo.x} y={el.rotulo.y} textAnchor={el.rotulo.ancora ?? 'start'} className={`diag-rotulo ${selecionado === el.ref ? 'ativo' : ''}`}
              transform={el.rotulo.vertical ? `rotate(-90 ${el.rotulo.x} ${el.rotulo.y})` : undefined}>
              {el.rotulo.texto}
            </text>
          ) : null,
        )}
    </svg>
  );
}
