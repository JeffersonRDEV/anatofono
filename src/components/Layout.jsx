import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import { usePersistente } from '../utils/storage.js';

const temaInicial = () => {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  } catch {
    return 'claro';
  }
};

export default function Layout() {
  const [tema, setTema] = usePersistente('tema', temaInicial());
  const [recolhido, setRecolhido] = usePersistente('menuRecolhido', false);
  const [aberto, setAberto] = useState(false);
  const local = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = tema === 'escuro' ? 'dark' : 'light';
  }, [tema]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [local.pathname]);

  return (
    <div className={`app ${recolhido ? 'menu-recolhido' : ''}`}>
      <a href="#conteudo-principal" className="pular" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo-principal')?.focus(); }}>
        Pular para o conteúdo
      </a>
      <Sidebar recolhido={recolhido} onRecolher={() => setRecolhido(!recolhido)} aberto={aberto} onFechar={() => setAberto(false)} />
      <div className="principal">
        <Header onMenu={() => setAberto(true)} tema={tema} onTema={() => setTema(tema === 'escuro' ? 'claro' : 'escuro')} />
        <main id="conteudo-principal" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="rodape">
          AnatoFono — plataforma pessoal de estudos. Conteúdo baseado nos roteiros da Profa. Mildred Medeiros, nas anotações de aula e em fontes científicas citadas em cada página.
          Não substitui o material oficial da disciplina.
        </footer>
      </div>
    </div>
  );
}
