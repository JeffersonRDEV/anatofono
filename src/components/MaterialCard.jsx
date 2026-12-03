/**
 * Card de um material com imagem (roteiro impresso, lousa, peça ou minha anotação),
 * mostrando a imagem ao lado da transcrição e das minhas anotações.
 * Os dados vêm de src/data/materiais.json.
 */
import { ZoomIn, PencilLine } from 'lucide-react';
import { arquivo } from '../utils/dados.js';

export const TIPOS_MATERIAL = {
  roteiro: { rotulo: 'Roteiro impresso', classe: 'lousa' },
  lousa: { rotulo: 'Lousa', classe: 'lousa' },
  peca: { rotulo: 'Peça da aula', classe: 'slide' },
  anotacao: { rotulo: 'Minhas anotações', classe: 'caderno' },
};

export default function MaterialCard({ material, onAmpliar, children }) {
  const tipo = TIPOS_MATERIAL[material.tipo] ?? TIPOS_MATERIAL.lousa;
  return (
    <article className={`card material-card material-${material.tipo}`}>
      <button className="material-imagem" onClick={() => onAmpliar(material)} aria-label={`Ampliar: ${material.titulo}`}>
        <img src={arquivo(material.imagem)} alt={material.titulo} loading="lazy" />
        <span><ZoomIn size={16} /> Ampliar</span>
      </button>
      <div className="material-corpo">
        <span className={`fonte fonte-${tipo.classe}`}>{tipo.rotulo}</span>
        <h3>{material.titulo}</h3>
        {material.notas?.length > 0 && (
          <div className="material-notas">
            <h4><PencilLine size={14} aria-hidden="true" /> {material.tipo === 'anotacao' ? 'Minhas anotações' : 'Observações'}</h4>
            <ul>{material.notas.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
        {material.transcricao?.length > 0 && (
          <details open={material.tipo !== 'anotacao'}>
            <summary>Transcrição da imagem</summary>
            <ul>{material.transcricao.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </details>
        )}
        {children}
      </div>
    </article>
  );
}
