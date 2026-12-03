/** Resumos por assunto — gerados a partir de src/data/conteudos/*.json. */
import { useSearchParams, Link } from 'react-router-dom';
import { ScrollText, Printer } from 'lucide-react';
import { CabecalhoPagina, Tabela, Fonte } from '../components/Ui.jsx';
import { conteudos, sistemasDisponiveis } from '../utils/dados.js';

export default function Resumos() {
  const [params, setParams] = useSearchParams();
  const id = params.get('s') ?? sistemasDisponiveis[0]?.id;
  const c = conteudos[id];

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Resumos" descricao="Revisão rápida de cada assunto. Use “Imprimir / salvar PDF” e escolha “Salvar como PDF” na janela do navegador." icone={ScrollText}>
        <button className="btn btn-primario" onClick={() => window.print()}><Printer size={16} /> Imprimir / salvar PDF</button>
      </CabecalhoPagina>

      <div className="filtros nao-imprimir">
        {sistemasDisponiveis.map((s) => (
          <button key={s.id} className={`chip ${s.id === id ? 'ativo' : ''}`} onClick={() => setParams({ s: s.id }, { replace: true })}>{s.titulo}</button>
        ))}
      </div>

      {c && (
        <article className="card resumo-folha">
          <header>
            <h2>{c.titulo}</h2>
            <p className="texto-suave">{c.aula} · {c.professora}</p>
          </header>

          <h3>Conceitos principais</h3>
          <ul className="lista-resumo">{c.resumo.map((r) => <li key={r}>{r}</li>)}</ul>

          <h3>Palavras-chave</h3>
          <div className="tags">{c.palavrasChave.map((p) => <span key={p} className="tag">{p}</span>)}</div>

          <h3>Estruturas anatômicas e funções</h3>
          <div className="tabela-scroll">
            <table>
              <thead><tr><th scope="col">Estrutura</th><th scope="col">Localização</th><th scope="col">Função</th><th scope="col">Origem</th></tr></thead>
              <tbody>
                {c.estruturas.map((e) => (
                  <tr key={e.id}><th scope="row">{e.nome}</th><td>{e.localizacao}</td><td>{e.funcao || '—'}</td><td><Fonte f={e.fonte} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>Precisa memorizar</h3>
          <div className="caixa-memorizar"><ul>{c.memorizar.map((m) => <li key={m}>{m}</li>)}</ul></div>

          <h3>Relações clínicas e fonoaudiológicas</h3>
          <ul className="lista-resumo">
            {[...c.fonoaudiologia, ...c.aplicacoesClinicas].map((b, i) => <li key={i}>{b.t}</li>)}
          </ul>

          <h3>Tabelas comparativas</h3>
          {c.tabelas.map((t) => <Tabela key={t.titulo} tabela={t} />)}

          <p className="nao-imprimir"><Link to={`/conteudo/${c.id}`}>Abrir o conteúdo completo →</Link></p>
        </article>
      )}
    </div>
  );
}
