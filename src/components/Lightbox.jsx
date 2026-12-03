import { useEffect } from 'react';
import { X } from 'lucide-react';

/** Mostra uma imagem ampliada. Fecha com Esc, clique fora ou botão. */
export default function Lightbox({ src, alt, legenda, onFechar }) {
  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onFechar]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onFechar}>
      <button className="btn-icone fechar" aria-label="Fechar" autoFocus onClick={onFechar}><X size={22} /></button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={src} alt={alt} />
        {legenda && <figcaption>{legenda}</figcaption>}
      </figure>
    </div>
  );
}
