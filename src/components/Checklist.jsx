import { usePersistente, chaveChecklist } from '../utils/storage.js';

/** Roteiro da aula prática: marque cada estrutura que já sabe identificar na peça. */
export default function Checklist({ sistemaId, grupos }) {
  const [marcados, setMarcados] = usePersistente('checklist', {});
  const total = grupos.reduce((n, g) => n + g.itens.length, 0);
  const feitos = grupos.reduce((n, g) => n + g.itens.filter((i) => marcados[chaveChecklist(sistemaId, g.grupo, i)]).length, 0);

  function alternar(chave) {
    setMarcados((m) => {
      const novo = { ...m };
      if (novo[chave]) delete novo[chave];
      else novo[chave] = true;
      return novo;
    });
  }

  function limpar() {
    setMarcados((m) => Object.fromEntries(Object.entries(m).filter(([k]) => !k.startsWith(`${sistemaId}::`))));
  }

  return (
    <div className="checklist">
      <div className="checklist-topo">
        <span><strong>{feitos}</strong> de {total} estruturas identificadas</span>
        {feitos > 0 && <button className="btn btn-link" onClick={limpar}>Desmarcar tudo</button>}
      </div>
      <div className="checklist-grupos">
        {grupos.map((g) => (
          <fieldset key={g.grupo} className="checklist-grupo">
            <legend>{g.grupo}</legend>
            {g.itens.map((item) => {
              const chave = chaveChecklist(sistemaId, g.grupo, item);
              return (
                <label key={item} className={marcados[chave] ? 'marcado' : ''}>
                  <input type="checkbox" checked={Boolean(marcados[chave])} onChange={() => alternar(chave)} />
                  <span>{item}</span>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
