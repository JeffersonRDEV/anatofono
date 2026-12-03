import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { eventosFixos } from '../utils/dados.js';
import { usePersistente } from '../utils/storage.js';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Calendário de estudos: aulas (calendario.json) + eventos pessoais (salvos no navegador). */
export default function Calendario() {
  const hoje = new Date();
  const [mes, setMes] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [dia, setDia] = useState(iso(hoje));
  const [pessoais, setPessoais] = usePersistente('eventos', []);
  const [titulo, setTitulo] = useState('');

  const todos = useMemo(() => [...eventosFixos.map((e) => ({ ...e, fixo: true })), ...pessoais], [pessoais]);
  const porDia = useMemo(() => todos.reduce((m, e) => ({ ...m, [e.data]: [...(m[e.data] ?? []), e] }), {}), [todos]);

  const inicio = mes.getDay();
  const qtd = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celulas = [...Array(inicio).fill(null), ...Array.from({ length: qtd }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1))];

  function adicionar(e) {
    e.preventDefault();
    if (!titulo.trim()) return;
    setPessoais((l) => [...l, { id: Date.now(), data: dia, titulo: titulo.trim() }]);
    setTitulo('');
  }

  const eventosDia = porDia[dia] ?? [];

  return (
    <div className="calendario">
      <div className="cal-topo">
        <button className="btn-icone" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft size={18} /></button>
        <strong>{MESES[mes.getMonth()]} {mes.getFullYear()}</strong>
        <button className="btn-icone" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight size={18} /></button>
      </div>
      <div className="cal-grade" role="grid">
        {DIAS.map((d, i) => <span key={i} className="cal-sem" aria-hidden="true">{d}</span>)}
        {celulas.map((d, i) => {
          if (!d) return <span key={i} />;
          const k = iso(d);
          const tem = porDia[k];
          return (
            <button key={i} className={`cal-dia ${k === iso(hoje) ? 'hoje' : ''} ${k === dia ? 'sel' : ''} ${tem ? 'com-evento' : ''}`}
              onClick={() => setDia(k)} aria-label={`${d.getDate()} de ${MESES[d.getMonth()]}${tem ? `, ${tem.length} evento(s)` : ''}`}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <div className="cal-eventos">
        <small>{dia.split('-').reverse().join('/')}</small>
        {eventosDia.length === 0 && <p className="texto-suave">Nenhum evento neste dia.</p>}
        <ul>
          {eventosDia.map((e, i) => (
            <li key={i} className={e.fixo ? 'fixo' : ''}>
              <span>{e.titulo}</span>
              {!e.fixo && (
                <button className="btn-icone" aria-label={`Remover ${e.titulo}`} onClick={() => setPessoais((l) => l.filter((x) => x.id !== e.id))}>
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <form onSubmit={adicionar} className="cal-form">
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Planejar estudo neste dia…" aria-label="Novo evento" />
          <button className="btn btn-primario btn-pequeno" aria-label="Adicionar evento"><Plus size={16} /></button>
        </form>
      </div>
    </div>
  );
}
