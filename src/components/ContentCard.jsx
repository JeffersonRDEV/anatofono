import { Link } from 'react-router-dom';
import { Star, CheckCircle2, Clock } from 'lucide-react';
import Icone from './Icone.jsx';
import { Barra } from './Ui.jsx';

/** Card de um sistema anatômico (Dashboard e Biblioteca). */
export default function ContentCard({ sistema, progresso, favorito }) {
  const corpo = (
    <>
      <div className="card-sistema-topo">
        <span className="card-sistema-icone" style={{ '--cor': sistema.cor }}>
          <Icone nome={sistema.icone} size={22} />
        </span>
        <div className="card-sistema-marcas">
          {favorito && <Star size={16} className="marca-favorito" aria-label="Favorito" />}
          {progresso?.concluido && <CheckCircle2 size={16} className="marca-concluido" aria-label="Concluído" />}
        </div>
      </div>
      <h3>{sistema.titulo}</h3>
      <p>{sistema.descricao}</p>
      {sistema.disponivel ? (
        <div className="card-sistema-rodape">
          <Barra valor={progresso?.pct ?? 0} pequena rotulo={`Progresso em ${sistema.titulo}`} />
          <small>{progresso?.pct ?? 0}% · {sistema.roteiro}</small>
        </div>
      ) : (
        <div className="card-sistema-rodape">
          <span className="selo-aguardando"><Clock size={14} aria-hidden="true" /> Aguardando material</span>
        </div>
      )}
    </>
  );

  return sistema.disponivel ? (
    <Link to={`/conteudo/${sistema.id}`} className="card card-sistema">{corpo}</Link>
  ) : (
    <Link to={`/biblioteca/${sistema.id}`} className="card card-sistema card-aguardando">{corpo}</Link>
  );
}
