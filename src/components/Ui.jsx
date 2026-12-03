/** Componentes pequenos e reutilizáveis de interface. */
import { FONTES } from '../utils/dados.js';

/** Etiqueta que mostra a origem da informação (slide, roteiro/lousa, minha anotação, complemento). */
export function Fonte({ f, curto = true }) {
  const info = FONTES[f] ?? FONTES.complemento;
  return (
    <span className={`fonte fonte-${f}`} title={info.rotulo}>
      {curto ? info.curto : info.rotulo}
    </span>
  );
}

export function LegendaFontes() {
  return (
    <div className="legenda-fontes" aria-label="Legenda da origem das informações">
      {Object.keys(FONTES).map((k) => (
        <Fonte key={k} f={k} curto={false} />
      ))}
    </div>
  );
}

/** Lista de blocos {f, t} com a origem de cada parágrafo. */
export function Blocos({ itens = [], comoLista = false }) {
  if (!itens.length) return <p className="texto-suave">Sem informações cadastradas.</p>;
  const Tag = comoLista ? 'ul' : 'div';
  return (
    <Tag className={comoLista ? 'lista-blocos' : 'blocos'}>
      {itens.map((b, i) =>
        comoLista ? (
          <li key={i}>
            <Fonte f={b.f} /> <span>{b.t}</span>
          </li>
        ) : (
          <p key={i}>
            <Fonte f={b.f} /> {b.t}
          </p>
        ),
      )}
    </Tag>
  );
}

export function Barra({ valor, rotulo, pequena = false }) {
  return (
    <div className={`barra ${pequena ? 'barra-pequena' : ''}`} role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100} aria-label={rotulo ?? 'Progresso'}>
      <div className="barra-preenchida" style={{ width: `${valor}%` }} />
    </div>
  );
}

export function CabecalhoPagina({ titulo, descricao, icone: IconeC, children }) {
  return (
    <header className="cabecalho-pagina">
      <div>
        <h1>
          {IconeC && <IconeC aria-hidden="true" className="icone-titulo" />}
          {titulo}
        </h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {children && <div className="cabecalho-acoes">{children}</div>}
    </header>
  );
}

export function Vazio({ titulo, children, icone: IconeC }) {
  return (
    <div className="vazio">
      {IconeC && <IconeC aria-hidden="true" size={36} />}
      <h3>{titulo}</h3>
      {children && <div>{children}</div>}
    </div>
  );
}

export function Alerta({ tipo = 'dica', titulo, children }) {
  return (
    <div className={`alerta alerta-${tipo}`} role="note">
      {titulo && <strong>{titulo}</strong>}
      <div>{children}</div>
    </div>
  );
}

export function Tabela({ tabela }) {
  return (
    <figure className="tabela-wrap">
      <figcaption>
        {tabela.titulo} {tabela.fonte && <Fonte f={tabela.fonte} />}
      </figcaption>
      <div className="tabela-scroll">
        <table>
          <thead>
            <tr>{tabela.colunas.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {tabela.linhas.map((l, i) => (
              <tr key={i}>{l.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
