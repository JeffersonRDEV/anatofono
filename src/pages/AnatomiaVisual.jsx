/**
 * Anatomia visual e interativa.
 * - "Imagens reais": ilustrações realistas dos slides com marcadores (src/data/atlas.json).
 * - "Esquemas": desenhos didáticos simplificados (src/data/diagramas.json).
 * Modo "Estudar": clique para ver as informações. Modo "Treinar": o site pede
 * uma estrutura e você clica nela (treino para a prova prática).
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Image, MousePointerClick, Target, RotateCcw, Eye, EyeOff, Camera, PenTool, Presentation } from 'lucide-react';
import Diagrama from '../components/Diagrama.jsx';
import AtlasImagem, { numerosDoAtlas } from '../components/AtlasImagem.jsx';
import { CabecalhoPagina, Fonte, Alerta } from '../components/Ui.jsx';
import { diagramas, atlas, estruturaPorId, sistemaPorId, imagensDoSistema, sistemasDisponiveis } from '../utils/dados.js';
import SlideGaleria from '../components/SlideGaleria.jsx';

function sortear(lista, exceto) {
  const opcoes = lista.filter((x) => x !== exceto);
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

export default function AnatomiaVisual() {
  const [params, setParams] = useSearchParams();
  const t = params.get('t');
  const tipo = t === 'esquema' || params.get('d') ? 'esquema' : t === 'slides' ? 'slides' : 'real';
  const lista = tipo === 'esquema' ? diagramas : atlas.filter((a) => (tipo === 'real' ? a.semTexto : !a.semTexto));
  const atualId = tipo === 'esquema' ? params.get('d') : params.get('a');
  const v = lista.find((x) => x.id === atualId) ?? lista[0];
  const sistema = sistemaPorId(v.sistema);
  const ehAtlas = tipo !== 'esquema';
  const refs = useMemo(() => (ehAtlas ? numerosDoAtlas(v) : [...new Set(v.elementos.map((e) => e.ref))]), [v, ehAtlas]);

  const [modo, setModo] = useState('estudar');
  const [sel, setSel] = useState(null);
  const [alvo, setAlvo] = useState(null);
  const [erro, setErro] = useState(null);
  const [placar, setPlacar] = useState({ certo: 0, total: 0 });
  const [rotulos, setRotulos] = useState(true);
  const [msg, setMsg] = useState('');
  const [galeria, setGaleria] = useState(v.sistema);
  useEffect(() => { setGaleria(v.sistema); }, [v.sistema]);

  // ao trocar de imagem/esquema, volta ao modo estudo sem nada selecionado
  useEffect(() => {
    setModo('estudar'); setRotulos(true);
    setSel(null); setAlvo(null); setErro(null); setPlacar({ certo: 0, total: 0 }); setMsg('');
  }, [v.id]);

  function trocar(id) {
    setParams(tipo === 'esquema' ? { t: 'esquema', d: id } : tipo === 'slides' ? { t: 'slides', a: id } : { a: id }, { replace: true });
  }
  function mudarTipo(novo) {
    setParams(novo === 'real' ? {} : { t: novo }, { replace: true });
  }

  function iniciarTreino() {
    setModo('treinar'); setRotulos(false); setSel(null); setErro(null);
    setPlacar({ certo: 0, total: 0 });
    setAlvo(sortear(refs)); setMsg('');
  }

  function clicar(ref) {
    if (modo === 'estudar') { setSel(ref); return; }
    const nomeAlvo = estruturaPorId(alvo, v.sistema)?.nome;
    if (ref === alvo) {
      setPlacar((p) => ({ certo: p.certo + 1, total: p.total + 1 }));
      setMsg(`✔ Certo! Isso é: ${nomeAlvo}.`);
      setErro(null); setSel(ref);
      setTimeout(() => { setSel(null); setAlvo((a) => sortear(refs, a)); }, 900);
    } else {
      setPlacar((p) => ({ ...p, total: p.total + 1 }));
      setMsg(`✘ Você clicou em: ${estruturaPorId(ref, v.sistema)?.nome}. Tente de novo.`);
      setErro(ref);
    }
  }

  const info = sel ? estruturaPorId(sel, v.sistema) : null;
  const refLink = tipo === 'esquema' ? v.elementos.find((e) => e.ref === sel)?.estrutura ?? sel : sel;

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Anatomia visual e interativa" descricao="Identifique as estruturas nas ilustrações realistas dos slides ou nos esquemas simplificados. Use o modo Treinar para se preparar para a prova prática." icone={Image} />

      <div className="segmentado tipo-visual" role="group" aria-label="Tipo de imagem">
        <button className={tipo === 'real' ? 'ativo' : ''} onClick={() => mudarTipo('real')}><Camera size={16} /> Imagens sem legendas</button>
        <button className={tipo === 'slides' ? 'ativo' : ''} onClick={() => mudarTipo('slides')}><Presentation size={16} /> Slides da aula</button>
        <button className={tipo === 'esquema' ? 'ativo' : ''} onClick={() => mudarTipo('esquema')}><PenTool size={16} /> Esquemas</button>
      </div>

      <div className="filtros">
        {lista.map((x) => (
          <button key={x.id} className={`chip ${x.id === v.id ? 'ativo' : ''}`} onClick={() => trocar(x.id)}>{x.curto ?? x.titulo.split(' — ')[0]}</button>
        ))}
      </div>

      <div className="visual-layout">
        <div className="card visual-desenho">
          <div className="visual-barra">
            <div className="segmentado" role="group" aria-label="Modo">
              <button className={modo === 'estudar' ? 'ativo' : ''} onClick={() => { setModo('estudar'); setAlvo(null); setRotulos(true); setErro(null); setMsg(''); }}>
                <MousePointerClick size={16} /> Estudar
              </button>
              <button className={modo === 'treinar' ? 'ativo' : ''} onClick={iniciarTreino}><Target size={16} /> Treinar</button>
            </div>
            <button className="btn btn-secundario btn-pequeno" onClick={() => setRotulos(!rotulos)}>
              {rotulos ? <EyeOff size={16} /> : <Eye size={16} />} {rotulos ? (ehAtlas ? 'Ocultar números' : 'Ocultar nomes') : (ehAtlas ? 'Mostrar números' : 'Mostrar nomes')}
            </button>
          </div>
          <h2 className="visual-titulo">{v.titulo}</h2>
          <p className="texto-suave">{v.descricao}</p>
          {modo === 'treinar' && alvo && (
            <div className="treino-alvo" aria-live="polite">
              <span>Clique em: <strong>{estruturaPorId(alvo, v.sistema)?.nome}</strong></span>
              <span className="placar">{placar.certo}/{placar.total}</span>
              <button className="btn-icone" onClick={iniciarTreino} aria-label="Reiniciar treino"><RotateCcw size={16} /></button>
            </div>
          )}
          {msg && <p className={`treino-msg ${msg.startsWith('✔') ? 'ok' : 'erro'}`}>{msg}</p>}

          {ehAtlas ? (
            <>
              <AtlasImagem atlas={v} selecionado={sel} erro={erro} onSelecionar={clicar} ocultarNumeros={!rotulos} />
              {rotulos && (
                <ol className="atlas-legenda">
                  {refs.map((r) => (
                    <li key={r}>
                      <button className={sel === r ? 'ativo' : ''} onClick={() => clicar(r)} disabled={modo === 'treinar'}>
                        {estruturaPorId(r, v.sistema)?.nome ?? r}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {v.semTexto ? (
                <p className="texto-suave legenda-diag">
                  Ilustração sem legendas: {v.credito.autor}, licença <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.pt_BR" target="_blank" rel="noreferrer">{v.credito.licenca}</a>, via Wikimedia Commons (<a href={v.credito.fonte} target="_blank" rel="noreferrer">arquivo original</a>). No modo Treinar os números somem e você identifica só pela forma, como na peça.
                </p>
              ) : (
                <p className="texto-suave legenda-diag">Ilustração do slide {v.imagem.match(/slide-(\d+)/)?.[1]?.replace(/^0/, '')} da professora. No modo Treinar os números somem, mas os nomes impressos no slide continuam visíveis — para treinar de verdade, use "Imagens sem legendas".</p>
              )}
            </>
          ) : (
            <>
              <Diagrama diagrama={v} selecionado={sel} destacarErro={erro} onSelecionar={clicar} ocultarRotulos={!rotulos} cor={sistema?.cor} />
              <p className="texto-suave legenda-diag">Esquema didático simplificado, fora de escala, desenhado para este site. Para a forma real, use "Imagens reais (slides)".</p>
            </>
          )}
        </div>

        <aside className="card visual-info" aria-live="polite">
          {info && modo === 'estudar' ? (
            <>
              <div className="info-topo"><h2>{info.nome}</h2><Fonte f={info.fonte ?? 'complemento'} /></div>
              <dl>
                {info.localizacao && <><dt>Localização</dt><dd>{info.localizacao}</dd></>}
                {info.funcao && <><dt>Função</dt><dd>{info.funcao}</dd></>}
                {info.caracteristicas && <><dt>Características</dt><dd>{info.caracteristicas}</dd></>}
                {info.relacoes && <><dt>Relações</dt><dd>{info.relacoes}</dd></>}
              </dl>
              {info.dica && <Alerta tipo="dica" titulo="Dica">{info.dica}</Alerta>}
              <Link className="btn btn-primario btn-pequeno" to={`/conteudo/${info.sistema ?? v.sistema}?e=${refLink}`}>Ver no conteúdo completo</Link>
            </>
          ) : (
            <div className="vazio">
              <MousePointerClick size={32} aria-hidden="true" />
              <h3>{modo === 'treinar' ? 'Modo treino' : 'Clique em uma estrutura'}</h3>
              <p className="texto-suave">
                {modo === 'treinar'
                  ? 'Os números/nomes ficam ocultos. Clique no marcador da estrutura pedida.'
                  : ehAtlas
                    ? 'Clique num marcador numerado (ou na lista abaixo da imagem) para ver nome, localização e função.'
                    : 'Nome, localização, função, características e relações aparecem aqui.'}
              </p>
            </div>
          )}
        </aside>
      </div>

      <section className="galeria-secao">
        <h2>Imagens dos slides da aula</h2>
        <p className="texto-suave">As imagens reais dos slides da professora, com a descrição do que cada uma mostra.</p>
        <div className="filtros">
          {sistemasDisponiveis.map((x) => (
            <button key={x.id} className={`chip ${galeria === x.id ? 'ativo' : ''}`} onClick={() => setGaleria(x.id)}>{x.titulo} ({imagensDoSistema(x.id).length})</button>
          ))}
        </div>
        <SlideGaleria key={galeria} imagens={imagensDoSistema(galeria)} sistemaId={galeria} />
      </section>
    </div>
  );
}
