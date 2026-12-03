/** Cartão que vira ao clicar (ou com Enter/Espaço). */
export default function Flashcard({ cartao, virado, onVirar, status }) {
  return (
    <button className={`flashcard ${virado ? 'virado' : ''}`} onClick={onVirar} aria-label={virado ? 'Mostrar pergunta' : 'Mostrar resposta'}>
      <div className="flashcard-interno">
        <div className="flashcard-face frente">
          <small>{cartao.assunto}{status ? ` · ${status === 'aprendido' ? 'aprendido ✓' : 'revisar'}` : ''}</small>
          <p>{cartao.frente}</p>
          <span className="flashcard-dica">Clique para ver a resposta</span>
        </div>
        <div className="flashcard-face verso" aria-hidden={!virado}>
          <small>Resposta</small>
          <p>{cartao.verso}</p>
        </div>
      </div>
    </button>
  );
}
