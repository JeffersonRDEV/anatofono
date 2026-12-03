/**
 * Página de estudo individual. TODO o texto vem de src/data/conteudos/<id>.json.
 * A ordem das seções está no array SECOES abaixo.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Star, CheckCircle2, Bookmark, Printer, FileText, Clock, GraduationCap, ArrowLeft, ExternalLink,
  Target, Lightbulb, PencilLine, Image as ImageIcon, X,
} from 'lucide-react';
import { Blocos, Fonte, Tabela, Alerta, LegendaFontes } from '../components/Ui.jsx';
import Checklist from '../components/Checklist.jsx';
import Diagrama from '../components/Diagrama.jsx';
import Icone from '../components/Icone.jsx';
import Lightbox from '../components/Lightbox.jsx';
import NaoEncontrada from './NaoEncontrada.jsx';
import { conteudos, sistemaPorId, diagramas, arquivo, estruturaPorId, materiaisDoSistema, imagensDoSistema, imagensDaEstrutura } from '../utils/dados.js';
import SlideGaleria, { VisualizadorSlides } from '../components/SlideGaleria.jsx';
import MaterialCard from '../components/MaterialCard.jsx';
import { useListaIds, usePersistente, registrarRecente } from '../utils/storage.js';

const SECOES = [
  ['introducao', '1. Introdução'],
  ['conceito', '2. Conceito e definição'],
  ['localizacao', '3. Anatomia e localização'],
  ['imagens', 'Imagens dos slides'],
  ['estruturas', '4. Estruturas envolvidas'],
  ['caracteristicas', '5. Características anatômicas'],
  ['funcoes', '6. Funções'],
  ['fisiologia', '7. Funcionamento fisiológico'],
  ['relacoes', '8. Relações com outros sistemas'],
  ['fono', '9. Importância para a Fonoaudiologia'],
  ['clinica', '10. Aplicações clínicas'],
  ['curiosidades', '11. Curiosidades científicas'],
  ['atencao', 'Atenção para a prova'],
  ['pratica', 'Roteiro da aula prática'],
  ['resumo', '12. Resumo para revisão'],
  ['materiais', 'Imagens e minhas anotações'],
  ['referencias', '13. Referências'],
  ['notas', 'Minhas observações'],
];

function irPara(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Secao({ id, titulo, children, destaque }) {
  return (
    <section id={id} className={`secao-conteudo ${destaque ? 'destaque-fono' : ''}`} aria-labelledby={`t-${id}`}>
      <h2 id={`t-${id}`}>{titulo}</h2>
      {children}
    </section>
  );
}

export default function Conteudo() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const c = conteudos[id];
  const s = sistemaPorId(id);
  const fav = useListaIds('favoritos');
  const conc = useListaIds('concluidos');
  const rev = useListaIds('revisar');
  const [notas, setNotas] = usePersistente('notas', {});
  const [grupo, setGrupo] = useState('Todos');
  const [foto, setFoto] = useState(null);
  const [diagSel, setDiagSel] = useState(null);
  const [slidesEstrutura, setSlidesEstrutura] = useState(null);
  const estruturaAlvo = params.get('e');

  useEffect(() => {
    if (c) registrarRecente(c.id);
    setGrupo('Todos');
  }, [c]);

  useEffect(() => {
    const alvo = estruturaAlvo ? `estrutura-${estruturaAlvo}` : params.get('sec');
    if (!alvo) return undefined;
    // espera o Layout terminar de rolar para o topo antes de ir até a seção
    const t = setTimeout(() => document.getElementById(alvo)?.scrollIntoView({ block: 'start' }), 400);
    return () => clearTimeout(t);
  }, [estruturaAlvo, params]);

  const grupos = useMemo(() => ['Todos', ...new Set(c?.estruturas?.map((e) => e.grupo) ?? [])], [c]);
  const diags = diagramas.filter((d) => d.sistema === id);

  if (!c) return <NaoEncontrada />;
  const estruturas = c.estruturas.filter((e) => grupo === 'Todos' || e.grupo === grupo);
  const infoDiag = diagSel ? estruturaPorId(diagSel, id) : null;

  return (
    <div className="pagina pagina-conteudo">
      <Link to="/biblioteca" className="voltar nao-imprimir"><ArrowLeft size={16} /> Biblioteca</Link>

      <header className="hero-conteudo" style={{ '--cor': s?.cor }}>
        <span className="card-sistema-icone grande"><Icone nome={s?.icone} size={32} /></span>
        <div>
          <p className="sobretitulo">{s?.titulo}</p>
          <h1>{c.titulo}</h1>
          <p>{c.subtitulo}</p>
          <ul className="meta">
            <li><GraduationCap size={16} aria-hidden="true" /> {c.professora}</li>
            <li><FileText size={16} aria-hidden="true" /> {c.aula}</li>
            <li><Clock size={16} aria-hidden="true" /> {c.tempoEstudo}</li>
          </ul>
        </div>
        <div className="acoes-conteudo nao-imprimir">
          <button className={`btn ${fav.tem(id) ? 'btn-ativo' : 'btn-secundario'}`} onClick={() => fav.alternar(id)} aria-pressed={fav.tem(id)}>
            <Star size={16} /> {fav.tem(id) ? 'Favorito' : 'Favoritar'}
          </button>
          <button className={`btn ${rev.tem(id) ? 'btn-ativo' : 'btn-secundario'}`} onClick={() => rev.alternar(id)} aria-pressed={rev.tem(id)}>
            <Bookmark size={16} /> {rev.tem(id) ? 'Salvo p/ revisar' : 'Revisar depois'}
          </button>
          <button className={`btn ${conc.tem(id) ? 'btn-sucesso' : 'btn-secundario'}`} onClick={() => conc.alternar(id)} aria-pressed={conc.tem(id)}>
            <CheckCircle2 size={16} /> {conc.tem(id) ? 'Concluído' : 'Marcar concluído'}
          </button>
          <button className="btn btn-secundario" onClick={() => window.print()}><Printer size={16} /> Imprimir</button>
        </div>
      </header>

      <div className="conteudo-layout">
        <nav className="sumario nao-imprimir" aria-label="Sumário da página">
          <strong>Nesta página</strong>
          <ul>
            {SECOES.map(([k, r]) => (
              <li key={k}><button onClick={() => irPara(k)}>{r}</button></li>
            ))}
          </ul>
        </nav>

        <article className="conteudo-texto">
          <LegendaFontes />

          <Secao id="introducao" titulo="1. Introdução">
            <Blocos itens={c.introducao} />
            <div className="caixa-objetivos">
              <h3><Target size={18} aria-hidden="true" /> Objetivos de aprendizagem</h3>
              <ul>{c.objetivos.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </Secao>

          <Secao id="conceito" titulo="2. Conceito e definição"><Blocos itens={c.conceito} /></Secao>

          <Secao id="localizacao" titulo="3. Anatomia e localização">
            <Blocos itens={c.localizacao} />
            {diags.length > 0 && (
              <div className="diag-embutido">
                {diags.map((d) => (
                  <figure key={d.id} className="card diag-card">
                    <figcaption><strong>{d.titulo}</strong><small>Clique nas estruturas · esquema didático, fora de escala</small></figcaption>
                    <Diagrama diagrama={d} selecionado={diagSel} onSelecionar={setDiagSel} cor={s?.cor} />
                  </figure>
                ))}
                {infoDiag && (
                  <div className="card diag-info" aria-live="polite">
                    <button className="btn-icone fechar" onClick={() => setDiagSel(null)} aria-label="Fechar"><X size={16} /></button>
                    <h3>{infoDiag.nome}</h3>
                    <dl>
                      {infoDiag.localizacao && <><dt>Localização</dt><dd>{infoDiag.localizacao}</dd></>}
                      {infoDiag.funcao && <><dt>Função</dt><dd>{infoDiag.funcao}</dd></>}
                      {infoDiag.caracteristicas && <><dt>Características</dt><dd>{infoDiag.caracteristicas}</dd></>}
                    </dl>
                  </div>
                )}
              </div>
            )}
          </Secao>

          <Secao id="imagens" titulo="Imagens dos slides da aula">
            <p className="texto-suave">Imagens dos slides da professora com a descrição do que cada uma mostra. Clique para ampliar e use as setas para passar.</p>
            <SlideGaleria imagens={imagensDoSistema(id)} sistemaId={id} />
          </Secao>

          <Secao id="estruturas" titulo="4. Estruturas envolvidas">
            <div className="filtros nao-imprimir">
              {grupos.map((g) => (
                <button key={g} className={`chip ${grupo === g ? 'ativo' : ''}`} onClick={() => setGrupo(g)} aria-pressed={grupo === g}>{g}</button>
              ))}
            </div>
            <div className="grade-estruturas">
              {estruturas.map((e) => (
                <article key={e.id} id={`estrutura-${e.id}`} className={`card estrutura ${estruturaAlvo === e.id ? 'alvo' : ''}`}>
                  <header>
                    <h3>{e.nome}</h3>
                    <Fonte f={e.fonte} />
                  </header>
                  <small className="estrutura-grupo">{e.grupo}</small>
                  <dl>
                    {e.localizacao && <><dt>Localização</dt><dd>{e.localizacao}</dd></>}
                    {e.funcao && <><dt>Função</dt><dd>{e.funcao}</dd></>}
                    {e.caracteristicas && <><dt>Características</dt><dd>{e.caracteristicas}</dd></>}
                    {e.relacoes && <><dt>Relações</dt><dd>{e.relacoes}</dd></>}
                  </dl>
                  {e.dica && <p className="dica-peca"><PencilLine size={15} aria-hidden="true" /> {e.dica}</p>}
                  {imagensDaEstrutura(e.id, id).length > 0 && (
                    <button className="btn btn-link ver-slide" onClick={() => setSlidesEstrutura(imagensDaEstrutura(e.id, id))}>
                      <ImageIcon size={15} /> Ver no slide ({imagensDaEstrutura(e.id, id).length})
                    </button>
                  )}
                </article>
              ))}
            </div>
          </Secao>

          <Secao id="caracteristicas" titulo="5. Características anatômicas">
            <Blocos itens={c.caracteristicas} comoLista />
            {c.tabelas?.map((t) => <Tabela key={t.titulo} tabela={t} />)}
          </Secao>

          <Secao id="funcoes" titulo="6. Funções"><Blocos itens={c.funcoes} comoLista /></Secao>
          <Secao id="fisiologia" titulo="7. Funcionamento fisiológico relacionado"><Blocos itens={c.fisiologia} /></Secao>
          <Secao id="relacoes" titulo="8. Relações com outros sistemas"><Blocos itens={c.relacoes} comoLista /></Secao>
          <Secao id="fono" titulo="9. Importância para a Fonoaudiologia" destaque><Blocos itens={c.fonoaudiologia} comoLista /></Secao>
          <Secao id="clinica" titulo="10. Aplicações clínicas">
            <Blocos itens={c.aplicacoesClinicas} comoLista />
            <p className="texto-suave aviso-clinico">Conteúdo educativo; não constitui orientação diagnóstica ou clínica individual.</p>
          </Secao>
          <Secao id="curiosidades" titulo="11. Curiosidades científicas">
            {c.curiosidades.map((b, i) => <div key={i} className="curiosidade"><Lightbulb size={18} aria-hidden="true" /><p><Fonte f={b.f} /> {b.t}</p></div>)}
          </Secao>

          <Secao id="atencao" titulo="Atenção para a prova">
            {c.alertas?.map((a) => <Alerta key={a.titulo} tipo={a.tipo} titulo={a.titulo}>{a.texto}</Alerta>)}
          </Secao>

          <Secao id="pratica" titulo="Roteiro da aula prática">
            <p className="texto-suave">Estruturas que a professora pediu para identificar nas peças. Marque as que você já reconhece — o progresso é salvo.</p>
            <Checklist sistemaId={id} grupos={c.roteiroPratica} />
          </Secao>

          <Secao id="resumo" titulo="12. Resumo para revisão">
            <ul className="lista-resumo">{c.resumo.map((r) => <li key={r}>{r}</li>)}</ul>
            <div className="caixa-memorizar">
              <h3>Para memorizar</h3>
              <ul>{c.memorizar.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
            <h3>Perguntas para revisão</h3>
            <ol className="perguntas-revisao">{c.perguntasRevisao.map((p) => <li key={p}>{p}</li>)}</ol>
            <div className="links-estudo nao-imprimir">
              <Link className="btn btn-primario" to={`/simulados?s=${id}`}>Fazer simulado</Link>
              <Link className="btn btn-secundario" to={`/flashcards?s=${id}`}>Revisar flashcards</Link>
              <Link className="btn btn-secundario" to={`/resumos?s=${id}`}>Resumo para imprimir</Link>
            </div>
          </Secao>

          <Secao id="materiais" titulo="Imagens da aula e minhas anotações">
            <div className="materiais-aula">
              {materiaisDoSistema(id).map((m) => <MaterialCard key={m.id} material={m} onAmpliar={setFoto} />)}
              {materiaisDoSistema(id).length === 0 && <p className="texto-suave"><ImageIcon size={14} /> Sem imagens ou anotações para este conteúdo.</p>}
            </div>
          </Secao>

          <Secao id="referencias" titulo="13. Referências">
            <ol className="referencias">
              {c.referencias.map((r) => (
                <li key={r.texto}>
                  <span className={`ref-tipo ref-${r.tipo}`}>{r.tipo === 'aula' ? 'Aula' : r.tipo === 'livro' ? 'Livro' : 'Artigo'}</span>{' '}
                  {r.texto}{' '}
                  {r.url && <a href={r.url} target="_blank" rel="noreferrer">Acessar <ExternalLink size={12} /></a>}
                </li>
              ))}
            </ol>
          </Secao>

          <Secao id="notas" titulo="Minhas observações">
            <textarea
              className="notas"
              rows={6}
              value={notas[id] ?? ''}
              onChange={(e) => setNotas((n) => ({ ...n, [id]: e.target.value }))}
              placeholder="Escreva aqui dúvidas, dicas da professora, macetes… (salvo automaticamente no navegador)"
              aria-label="Minhas observações"
            />
          </Secao>
        </article>
      </div>

      {slidesEstrutura && <VisualizadorSlides imagens={slidesEstrutura} inicio={0} onFechar={() => setSlidesEstrutura(null)} />}
      {foto && <Lightbox src={arquivo(foto.imagem)} alt={foto.titulo} legenda={foto.titulo} onFechar={() => setFoto(null)} />}
    </div>
  );
}
