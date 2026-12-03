/**
 * Galeria das imagens dos slides (src/data/imagens.json).
 * Clique numa imagem para ampliar; use as setas (← →) ou os botões para navegar.
 */
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { arquivo, estruturaPorId } from '../utils/dados.js';

export function VisualizadorSlides({ imagens, inicio, onFechar }) {
  const [i, setI] = useState(inicio);
  const img = imagens[i];
  const ir = useCallback((d) => setI((x) => (x + d + imagens.length) % imagens.length), [imagens.length]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') onFechar();
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [ir, onFechar]);

  if (!img) return null;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={img.titulo} onClick={onFechar}>
      <button className="btn-icone fechar" aria-label="Fechar" autoFocus onClick={onFechar}><X size={22} /></button>
      {imagens.length > 1 && (
        <>
          <button className="btn-icone lb-nav lb-ant" aria-label="Imagem anterior" onClick={(e) => { e.stopPropagation(); ir(-1); }}><ChevronLeft /></button>
          <button className="btn-icone lb-nav lb-prox" aria-label="Próxima imagem" onClick={(e) => { e.stopPropagation(); ir(1); }}><ChevronRight /></button>
        </>
      )}
      <figure className="lb-slide" onClick={(e) => e.stopPropagation()}>
        <img src={arquivo(img.arquivo)} alt={`${img.titulo}: ${img.descricao}`} />
        <figcaption>
          <strong>{img.titulo}</strong> <small>· slide {img.slide}{imagens.length > 1 ? ` · ${i + 1}/${imagens.length}` : ''}</small>
          <p>{img.descricao}</p>
        </figcaption>
      </figure>
    </div>
  );
}

export default function SlideGaleria({ imagens, sistemaId }) {
  const [aberta, setAberta] = useState(null);
  if (!imagens.length) return <p className="texto-suave">Sem imagens de slides para este conteúdo.</p>;
  return (
    <>
      <div className="galeria-slides">
        {imagens.map((img, k) => (
          <figure key={img.id} className="card slide-fig">
            <button className="slide-thumb" onClick={() => setAberta(k)} aria-label={`Ampliar: ${img.titulo}`}>
              <img src={arquivo(img.arquivo)} alt={img.titulo} loading="lazy" />
              <span><ZoomIn size={14} /> slide {img.slide}</span>
            </button>
            <figcaption>
              <strong>{img.titulo}</strong>
              <p>{img.descricao}</p>
              {img.estruturas.length > 0 && (
                <div className="tags">
                  {img.estruturas.slice(0, 6).map((id) => <span key={id} className="tag">{estruturaPorId(id, sistemaId)?.nome?.split(' (')[0] ?? id}</span>)}
                  {img.estruturas.length > 6 && <span className="tag">+{img.estruturas.length - 6}</span>}
                </div>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      {aberta !== null && <VisualizadorSlides imagens={imagens} inicio={aberta} onFechar={() => setAberta(null)} />}
    </>
  );
}
