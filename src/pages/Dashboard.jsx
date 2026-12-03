import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, AlarmClock, BookCheck, Layers, ClipboardCheck, Star, History, ListTodo, CalendarDays, Pencil, Library, FileText } from 'lucide-react';
import ContentCard from '../components/ContentCard.jsx';
import Calendario from '../components/Calendario.jsx';
import Icone from '../components/Icone.jsx';
import { Barra, LegendaFontes } from '../components/Ui.jsx';
import { sistemas, sistemasDisponiveis, conteudos, cartoes, sistemaPorId, materiais, avisos } from '../utils/dados.js';
import { usePersistente } from '../utils/storage.js';
import { useProgresso } from '../utils/progresso.js';

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export default function Dashboard() {
  const [nome, setNome] = usePersistente('nome', '');
  const [editando, setEditando] = useState(false);
  const [favoritos] = usePersistente('favoritos', []);
  const [recentes] = usePersistente('recentes', []);
  const [revisar] = usePersistente('revisar', []);
  const [fc] = usePersistente('flashcards', {});
  const [hist] = usePersistente('simulados', []);
  const { porSistema, geral } = useProgresso();

  const aprendidos = Object.values(fc).filter((v) => v === 'aprendido').length;
  const fcRevisar = Object.values(fc).filter((v) => v === 'revisar').length;
  const media = hist.length ? Math.round(hist.reduce((n, h) => n + (h.acertos / h.total) * 100, 0) / hist.length) : null;

  const continuar =
    recentes.map((r) => r.id).find((id) => conteudos[id] && !porSistema[id]?.concluido) ??
    sistemasDisponiveis.find((s) => !porSistema[s.id]?.concluido)?.id ??
    sistemasDisponiveis[0]?.id;

  const pendentes = sistemasDisponiveis
    .filter((s) => !porSistema[s.id].concluido)
    .map((s) => ({ s, falta: porSistema[s.id].total - porSistema[s.id].feitos }));

  return (
    <div className="pagina dashboard">
      <section className="boas-vindas">
        <div>
          <p className="sobretitulo">{saudacao()},</p>
          {editando ? (
            <form onSubmit={(e) => { e.preventDefault(); setEditando(false); }} className="form-nome">
              <input autoFocus value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" />
              <button className="btn btn-claro btn-pequeno">Salvar</button>
            </form>
          ) : (
            <h1>
              {nome || 'estudante'}!{' '}
              <button className="btn-icone btn-icone-claro" onClick={() => setEditando(true)} aria-label="Editar nome"><Pencil size={16} /></button>
            </h1>
          )}
          <p>
            O conteúdo de <strong>{materiais.slides.length} roteiros</strong>, do roteiro impresso, das lousas e das suas anotações está organizado em {sistemasDisponiveis.length} módulos de estudo.
          </p>
          {continuar && (
            <Link to={`/conteudo/${continuar}`} className="btn btn-claro">
              <PlayCircle size={18} aria-hidden="true" /> Continuar: {sistemaPorId(continuar)?.titulo}
            </Link>
          )}
        </div>
        <div className="anel-progresso" style={{ '--pct': geral }} role="img" aria-label={`Progresso geral ${geral}%`}>
          <span>{geral}%</span>
          <small>progresso geral</small>
        </div>
      </section>

      {avisos.filter((a) => new Date().toISOString().slice(0, 10) <= a.ate).map((a) => (
        <section key={a.titulo} className="card aviso-prova" role="note">
          <AlarmClock size={28} aria-hidden="true" />
          <div>
            <strong>{a.titulo}</strong>
            <p>{a.texto}</p>
          </div>
        </section>
      ))}

      <section className="grade-estatisticas">
        <div className="card estat"><Library aria-hidden="true" /><div><strong>{sistemasDisponiveis.length}/{sistemas.length}</strong><span>módulos com conteúdo</span></div></div>
        <div className="card estat"><BookCheck aria-hidden="true" /><div><strong>{Object.values(porSistema).filter((p) => p.concluido).length}</strong><span>módulos concluídos</span></div></div>
        <div className="card estat"><Layers aria-hidden="true" /><div><strong>{aprendidos}/{cartoes.length}</strong><span>flashcards aprendidos</span></div></div>
        <div className="card estat"><ClipboardCheck aria-hidden="true" /><div><strong>{media === null ? '—' : `${media}%`}</strong><span>{hist.length} simulado(s) · média</span></div></div>
      </section>

      <div className="dash-colunas">
        <div className="dash-principal">
          <section className="card bloco">
            <h2><ListTodo size={20} aria-hidden="true" /> Atividades pendentes</h2>
            <ul className="lista-pendentes">
              {pendentes.map(({ s, falta }) => (
                <li key={s.id}>
                  <Link to={`/conteudo/${s.id}?sec=pratica`}>
                    <Icone nome={s.icone} size={18} style={{ color: s.cor }} />
                    <span><strong>{s.titulo}</strong> — {falta > 0 ? `${falta} estruturas do roteiro prático para identificar` : 'marcar como concluído'}</span>
                  </Link>
                  <Barra valor={porSistema[s.id].pct} pequena rotulo={s.titulo} />
                </li>
              ))}
              {fcRevisar > 0 && (
                <li><Link to="/flashcards?status=revisar"><Layers size={18} /> <span><strong>{fcRevisar}</strong> flashcards marcados para revisar</span></Link></li>
              )}
              {revisar.map((id) => (
                <li key={`r-${id}`}><Link to={`/conteudo/${id}`}><History size={18} /> <span>Revisar: <strong>{sistemaPorId(id)?.titulo}</strong></span></Link></li>
              ))}
              {pendentes.length === 0 && fcRevisar === 0 && <li className="texto-suave">Tudo em dia! 🎉</li>}
            </ul>
          </section>

          <section>
            <div className="secao-titulo">
              <h2>Sistemas anatômicos</h2>
              <Link to="/biblioteca">Ver biblioteca completa</Link>
            </div>
            <div className="grade-cards">
              {sistemasDisponiveis.map((s) => (
                <ContentCard key={s.id} sistema={s} progresso={porSistema[s.id]} favorito={favoritos.includes(s.id)} />
              ))}
            </div>
          </section>

          <section className="card bloco">
            <h2><FileText size={20} aria-hidden="true" /> De onde vem cada informação?</h2>
            <p className="texto-suave">Em todo o site, cada trecho mostra uma etiqueta com sua origem — assim você sabe o que é da professora e o que foi complementado por pesquisa.</p>
            <LegendaFontes />
          </section>
        </div>

        <aside className="dash-lateral">
          <section className="card bloco">
            <h2><History size={20} aria-hidden="true" /> Últimos acessados</h2>
            {recentes.length === 0 ? <p className="texto-suave">Abra um conteúdo para ele aparecer aqui.</p> : (
              <ul className="lista-simples">
                {recentes.filter((r) => conteudos[r.id]).slice(0, 5).map((r) => (
                  <li key={r.id}><Link to={`/conteudo/${r.id}`}>{conteudos[r.id].titulo}</Link><small>{new Date(r.ts).toLocaleDateString('pt-BR')}</small></li>
                ))}
              </ul>
            )}
          </section>
          <section className="card bloco">
            <h2><Star size={20} aria-hidden="true" /> Favoritos</h2>
            {favoritos.length === 0 ? <p className="texto-suave">Use a estrela nas páginas de conteúdo.</p> : (
              <ul className="lista-simples">
                {favoritos.filter((id) => conteudos[id]).map((id) => <li key={id}><Link to={`/conteudo/${id}`}>{conteudos[id].titulo}</Link></li>)}
              </ul>
            )}
          </section>
          <section className="card bloco">
            <h2><CalendarDays size={20} aria-hidden="true" /> Calendário de estudos</h2>
            <Calendario />
          </section>
        </aside>
      </div>
    </div>
  );
}
