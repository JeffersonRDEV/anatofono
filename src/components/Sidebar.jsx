/**
 * Menu lateral. Para adicionar/remover itens do menu, edite o array MENU.
 */
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Library, Image, ScrollText, Network, ClipboardCheck,
  Layers, BookA, Star, ChevronsLeft, ChevronsRight, X, Stethoscope,
} from 'lucide-react';

export const MENU = [
  { para: '/', rotulo: 'Dashboard', icone: LayoutDashboard },
  { para: '/biblioteca', rotulo: 'Biblioteca', icone: Library },
  { para: '/anatomia-visual', rotulo: 'Anatomia visual', icone: Image },
  { para: '/resumos', rotulo: 'Resumos', icone: ScrollText },
  { para: '/mapas', rotulo: 'Mapas mentais', icone: Network },
  { para: '/simulados', rotulo: 'Simulados', icone: ClipboardCheck },
  { para: '/flashcards', rotulo: 'Flashcards', icone: Layers },
  { para: '/glossario', rotulo: 'Glossário', icone: BookA },
  { para: '/progresso', rotulo: 'Favoritos e progresso', icone: Star },
];

export default function Sidebar({ recolhido, onRecolher, aberto, onFechar }) {
  return (
    <>
      <div className={`sidebar-fundo ${aberto ? 'visivel' : ''}`} onClick={onFechar} aria-hidden="true" />
      <aside className={`sidebar ${recolhido ? 'recolhido' : ''} ${aberto ? 'aberto' : ''}`} aria-label="Menu principal">
        <div className="sidebar-topo">
          <div className="logo">
            <span className="logo-icone"><Stethoscope size={20} aria-hidden="true" /></span>
            <span className="logo-texto">
              <strong>AnatoFono</strong>
              <small>Anatomia · Fonoaudiologia</small>
            </span>
          </div>
          <button className="btn-icone so-mobile" onClick={onFechar} aria-label="Fechar menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          <ul>
            {MENU.map(({ para, rotulo, icone: I }) => (
              <li key={para}>
                <NavLink to={para} end={para === '/'} onClick={onFechar} title={recolhido ? rotulo : undefined}>
                  <I size={19} aria-hidden="true" />
                  <span className="rotulo-menu">{rotulo}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button className="btn-recolher so-desktop" onClick={onRecolher} aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'}>
          {recolhido ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          <span className="rotulo-menu">Recolher menu</span>
        </button>
      </aside>
    </>
  );
}
