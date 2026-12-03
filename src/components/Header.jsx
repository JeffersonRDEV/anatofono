import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Search, Sun, Moon } from 'lucide-react';

export default function Header({ onMenu, tema, onTema }) {
  const navigate = useNavigate();
  const local = useLocation();
  const [q, setQ] = useState('');

  useEffect(() => {
    if (local.pathname === '/busca') setQ(new URLSearchParams(local.search).get('q') ?? '');
  }, [local]);

  function enviar(e) {
    e.preventDefault();
    if (q.trim()) navigate(`/busca?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="topo">
      <button className="btn-icone so-mobile" onClick={onMenu} aria-label="Abrir menu">
        <Menu size={22} />
      </button>
      <form className="busca-global" role="search" onSubmit={enviar}>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar estruturas, sistemas, termos…"
          aria-label="Busca global"
        />
      </form>
      <button className="btn-icone" onClick={onTema} aria-label={tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo escuro'} title="Alternar tema">
        {tema === 'escuro' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </header>
  );
}
