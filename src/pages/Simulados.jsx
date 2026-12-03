/** Simulados — questões em src/data/questoes.json. */
import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ClipboardCheck, CheckCircle2, XCircle, RotateCcw, Play, Trophy, ArrowRight } from 'lucide-react';
import { CabecalhoPagina, Vazio } from '../components/Ui.jsx';
import { questoes, sistemaPorId, sistemasDisponiveis } from '../utils/dados.js';
import { usePersistente } from '../utils/storage.js';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const DIFS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
const embaralhar = (l) => [...l].sort(() => Math.random() - 0.5);

function Configuracao({ onIniciar, inicial }) {
  const [sistema, setSistema] = useState(inicial ?? 'todos');
  const [assunto, setAssunto] = useState('todos');
  const [dif, setDif] = useState('todos');
  const [qtd, setQtd] = useState('10');
  const [soPratica, setSoPratica] = useState(false);

  const assuntos = useMemo(() => [...new Set(questoes.filter((q) => (sistema === 'todos' || q.sistema === sistema) && (!soPratica || q.pratica)).map((q) => q.assunto))], [sistema, soPratica]);
  const filtradas = questoes.filter((q) => (sistema === 'todos' || q.sistema === sistema) && (assunto === 'todos' || q.assunto === assunto) && (dif === 'todos' || q.dificuldade === dif) && (!soPratica || q.pratica));

  return (
    <form className="card bloco config-simulado" onSubmit={(e) => { e.preventDefault(); onIniciar(filtradas, { sistema, assunto, dif, soPratica }, qtd); }}>
      <h2>Montar simulado</h2>
      <div className="campos">
        <label>Sistema anatômico
          <select value={sistema} onChange={(e) => { setSistema(e.target.value); setAssunto('todos'); }}>
            <option value="todos">Todos</option>
            {sistemasDisponiveis.map((s) => <option key={s.id} value={s.id}>{s.titulo}</option>)}
          </select>
        </label>
        <label>Assunto
          <select value={assunto} onChange={(e) => setAssunto(e.target.value)}>
            <option value="todos">Todos</option>
            {assuntos.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label>Dificuldade
          <select value={dif} onChange={(e) => setDif(e.target.value)}>
            <option value="todos">Todas</option>
            {Object.entries(DIFS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Quantidade
          <select value={qtd} onChange={(e) => setQtd(e.target.value)}>
            {['5', '10', '15', '20'].map((n) => <option key={n}>{n}</option>)}
            <option value="todas">Todas</option>
          </select>
        </label>
      </div>
      <label className="check-pratica">
        <input type="checkbox" checked={soPratica} onChange={(e) => { setSoPratica(e.target.checked); setAssunto('todos'); }} />
        <span><strong>Só o que cai na prova prática</strong> — apenas questões sobre as estruturas do roteiro impresso e das lousas</span>
      </label>
      <p className="texto-suave">{filtradas.length} questão(ões) disponíveis com esses filtros. Todas foram elaboradas a partir dos conteúdos cadastrados.</p>
      <button className="btn btn-primario" disabled={!filtradas.length}><Play size={16} /> Iniciar simulado</button>
    </form>
  );
}

export default function Simulados() {
  const [params] = useSearchParams();
  const [hist, setHist] = usePersistente('simulados', []);
  const [lista, setLista] = useState(null);
  const [filtros, setFiltros] = useState(null);
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState(null);
  const [confirmado, setConfirmado] = useState(false);
  const [respostas, setRespostas] = useState([]);

  function iniciar(filtradas, f, qtd) {
    const n = qtd === 'todas' ? filtradas.length : Math.min(Number(qtd), filtradas.length);
    setLista(embaralhar(filtradas).slice(0, n));
    setFiltros(f); setI(0); setEscolha(null); setConfirmado(false); setRespostas([]);
  }

  function confirmar() {
    setConfirmado(true);
    const nova = [...respostas, { id: lista[i].id, escolha, certa: escolha === lista[i].correta }];
    setRespostas(nova);
    if (i === lista.length - 1) {
      const acertos = nova.filter((r) => r.certa).length;
      setHist((h) => [{ data: Date.now(), filtros, acertos, total: lista.length }, ...h].slice(0, 30));
    }
  }

  function proxima() {
    setI(i + 1); setEscolha(null); setConfirmado(false);
  }

  const fim = lista && confirmado && i === lista.length - 1;
  const acertos = respostas.filter((r) => r.certa).length;
  const q = lista?.[i];

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Questionários e simulados" descricao="Questões de múltipla escolha com correção automática, explicação e justificativa de cada alternativa." icone={ClipboardCheck} />

      {!lista && (
        <div className="simulado-inicio">
          <Configuracao onIniciar={iniciar} inicial={params.get('s')} />
          <section className="card bloco">
            <h2>Histórico de desempenho</h2>
            {hist.length === 0 ? <p className="texto-suave">Nenhum simulado feito ainda.</p> : (
              <ul className="historico">
                {hist.map((h, k) => {
                  const pct = Math.round((h.acertos / h.total) * 100);
                  return (
                    <li key={k}>
                      <span>{new Date(h.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
                      <span>{h.filtros.sistema === 'todos' ? 'Todos os sistemas' : sistemaPorId(h.filtros.sistema)?.titulo}{h.filtros.soPratica ? ' · prova prática' : ''}</span>
                      <strong className={pct >= 70 ? 'bom' : pct >= 50 ? 'medio' : 'ruim'}>{h.acertos}/{h.total} ({pct}%)</strong>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      {lista && !fim && q && (
        <div className="card bloco questao">
          <div className="questao-topo">
            <span>Questão {i + 1} de {lista.length}</span>
            <span className="tag">{sistemaPorId(q.sistema)?.titulo} · {q.assunto} · {DIFS[q.dificuldade]}</span>
          </div>
          <div className="barra barra-pequena"><div className="barra-preenchida" style={{ width: `${((i + (confirmado ? 1 : 0)) / lista.length) * 100}%` }} /></div>
          <h2 className="enunciado">{q.enunciado}</h2>
          <fieldset className="alternativas" disabled={confirmado}>
            <legend className="sr-only">Alternativas</legend>
            {q.alternativas.map((a, k) => {
              const estado = confirmado ? (k === q.correta ? 'correta' : k === escolha ? 'errada' : '') : k === escolha ? 'marcada' : '';
              return (
                <label key={k} className={`alternativa ${estado}`}>
                  <input type="radio" name="alt" checked={escolha === k} onChange={() => setEscolha(k)} />
                  <span className="letra">{LETRAS[k]}</span>
                  <span className="alt-texto">
                    {a}
                    {confirmado && <small className="justificativa">{q.justificativas[k]}</small>}
                  </span>
                  {confirmado && k === q.correta && <CheckCircle2 size={18} aria-label="Correta" />}
                  {confirmado && k === escolha && k !== q.correta && <XCircle size={18} aria-label="Sua resposta (errada)" />}
                </label>
              );
            })}
          </fieldset>
          {confirmado && (
            <div className={`feedback ${escolha === q.correta ? 'ok' : 'erro'}`} aria-live="polite">
              <strong>{escolha === q.correta ? 'Resposta correta!' : `Resposta incorreta. A correta é a ${LETRAS[q.correta]}.`}</strong>
              <p>{q.explicacao}</p>
            </div>
          )}
          <div className="questao-acoes">
            <button className="btn btn-secundario" onClick={() => setLista(null)}>Sair</button>
            {!confirmado ? (
              <button className="btn btn-primario" disabled={escolha === null} onClick={confirmar}>Confirmar resposta</button>
            ) : (
              <button className="btn btn-primario" onClick={proxima}>Próxima <ArrowRight size={16} /></button>
            )}
          </div>
        </div>
      )}

      {fim && (
        <div className="card bloco resultado">
          <Trophy size={40} aria-hidden="true" />
          <h2>Pontuação final: {acertos}/{lista.length}</h2>
          <p className="resultado-pct">{Math.round((acertos / lista.length) * 100)}% de acertos</p>
          <ul className="revisao-respostas">
            {lista.map((x, k) => (
              <li key={x.id} className={respostas[k]?.certa ? 'ok' : 'erro'}>
                {respostas[k]?.certa ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                <span>{x.enunciado}</span>
                {!respostas[k]?.certa && <small>Correta: {LETRAS[x.correta]}) {x.alternativas[x.correta]} — <Link to={`/conteudo/${x.sistema}`}>revisar conteúdo</Link></small>}
              </li>
            ))}
          </ul>
          <div className="questao-acoes">
            <button className="btn btn-secundario" onClick={() => setLista(null)}>Novo simulado</button>
            <button className="btn btn-primario" onClick={() => iniciar(lista, filtros, 'todas')}><RotateCcw size={16} /> Refazer este simulado</button>
          </div>
        </div>
      )}

      {lista && lista.length === 0 && <Vazio titulo="Nenhuma questão com esses filtros." />}
    </div>
  );
}
