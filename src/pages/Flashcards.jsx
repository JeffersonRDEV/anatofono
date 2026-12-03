/** Flashcards — cartões em src/data/flashcards.json. */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layers, ChevronLeft, ChevronRight, Check, RotateCw, Shuffle } from 'lucide-react';
import Flashcard from '../components/Flashcard.jsx';
import { CabecalhoPagina, Barra, Vazio } from '../components/Ui.jsx';
import { cartoes, sistemasDisponiveis } from '../utils/dados.js';
import { usePersistente } from '../utils/storage.js';

export default function Flashcards() {
  const [params, setParams] = useSearchParams();
  const sistema = params.get('s') ?? 'todos';
  const status = params.get('status') ?? 'todos';
  const soPratica = params.get('pratica') === '1';
  const [marcas, setMarcas] = usePersistente('flashcards', {});
  const [ordem, setOrdem] = useState(null);
  const [i, setI] = useState(0);
  const [virado, setVirado] = useState(false);

  const filtrados = useMemo(() => {
    const base = cartoes.filter((c) => (sistema === 'todos' || c.sistema === sistema) && (!soPratica || c.pratica) && (status === 'todos' || (status === 'pendentes' ? marcas[c.id] !== 'aprendido' : marcas[c.id] === status)));
    return ordem ? ordem.map((id) => base.find((c) => c.id === id)).filter(Boolean) : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sistema, status, ordem, soPratica]);

  useEffect(() => { setI(0); setVirado(false); }, [sistema, status, ordem, soPratica]);

  const atual = filtrados[Math.min(i, filtrados.length - 1)];
  const doSistema = cartoes.filter((c) => (sistema === 'todos' || c.sistema === sistema) && (!soPratica || c.pratica));
  const aprendidos = doSistema.filter((c) => marcas[c.id] === 'aprendido').length;

  function filtrar(chave, valor) {
    const p = new URLSearchParams(params);
    p.set(chave, valor);
    setParams(p, { replace: true });
    setOrdem(null);
  }

  function ir(delta) {
    setVirado(false);
    setI((x) => (x + delta + filtrados.length) % filtrados.length);
  }

  function marcar(valor) {
    setMarcas((m) => ({ ...m, [atual.id]: valor }));
    if (filtrados.length > 1) setTimeout(() => ir(1), 150);
  }

  useEffect(() => {
    function tecla(e) {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    }
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Flashcards" descricao="Leia a pergunta, tente responder e vire o cartão. Use as setas do teclado para navegar." icone={Layers} />

      <div className="filtros">
        <button className={`chip ${sistema === 'todos' ? 'ativo' : ''}`} onClick={() => filtrar('s', 'todos')}>Todos</button>
        {sistemasDisponiveis.map((s) => (
          <button key={s.id} className={`chip ${sistema === s.id ? 'ativo' : ''}`} onClick={() => filtrar('s', s.id)}>{s.titulo}</button>
        ))}
      </div>
      <div className="filtros">
        {[['todos', 'Todos os cartões'], ['pendentes', 'Ainda não aprendidos'], ['revisar', 'Marcados para revisar'], ['aprendido', 'Aprendidos']].map(([k, r]) => (
          <button key={k} className={`chip chip-claro ${status === k ? 'ativo' : ''}`} onClick={() => filtrar('status', k)}>{r}</button>
        ))}
      </div>

      <label className="check-pratica">
        <input type="checkbox" checked={soPratica} onChange={(e) => filtrar('pratica', e.target.checked ? '1' : '0')} />
        <span><strong>Só o que cai na prova prática</strong> — cartões sobre as estruturas do roteiro impresso e das lousas</span>
      </label>

      <div className="fc-progresso">
        <span>{aprendidos} de {doSistema.length} aprendidos</span>
        <Barra valor={doSistema.length ? Math.round((aprendidos / doSistema.length) * 100) : 0} rotulo="Flashcards aprendidos" />
      </div>

      {!atual ? (
        <Vazio titulo="Nenhum cartão aqui" icone={Layers}><p>Troque o filtro para ver outros cartões.</p></Vazio>
      ) : (
        <div className="fc-area">
          <p className="fc-contador">Cartão {Math.min(i, filtrados.length - 1) + 1} de {filtrados.length}</p>
          <Flashcard cartao={atual} virado={virado} onVirar={() => setVirado(!virado)} status={marcas[atual.id]} />
          <div className="fc-acoes">
            <button className="btn-icone grande" onClick={() => ir(-1)} aria-label="Cartão anterior"><ChevronLeft /></button>
            <button className="btn btn-aviso" onClick={() => marcar('revisar')}><RotateCw size={16} /> Revisar</button>
            <button className="btn btn-sucesso" onClick={() => marcar('aprendido')}><Check size={16} /> Aprendi</button>
            <button className="btn-icone grande" onClick={() => ir(1)} aria-label="Próximo cartão"><ChevronRight /></button>
          </div>
          <button className="btn btn-link" onClick={() => setOrdem(filtrados.map((c) => c.id).sort(() => Math.random() - 0.5))}><Shuffle size={16} /> Embaralhar</button>
        </div>
      )}
    </div>
  );
}
