/**
 * Rotas do site. Para criar uma nova página: crie o arquivo em src/pages,
 * importe aqui, adicione uma <Route> e (opcional) um item em components/Sidebar.jsx.
 */
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Biblioteca from './pages/Biblioteca.jsx';
import Conteudo from './pages/Conteudo.jsx';
import AnatomiaVisual from './pages/AnatomiaVisual.jsx';
import Resumos from './pages/Resumos.jsx';
import MapasMentais from './pages/MapasMentais.jsx';
import Simulados from './pages/Simulados.jsx';
import Flashcards from './pages/Flashcards.jsx';
import Glossario from './pages/Glossario.jsx';
import Favoritos from './pages/Favoritos.jsx';
import Busca from './pages/Busca.jsx';
import NaoEncontrada from './pages/NaoEncontrada.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="biblioteca" element={<Biblioteca />} />
        <Route path="biblioteca/:id" element={<Biblioteca />} />
        <Route path="conteudo/:id" element={<Conteudo />} />
        <Route path="anatomia-visual" element={<AnatomiaVisual />} />
        <Route path="resumos" element={<Resumos />} />
        <Route path="mapas" element={<MapasMentais />} />
        <Route path="simulados" element={<Simulados />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="glossario" element={<Glossario />} />
        <Route path="progresso" element={<Favoritos />} />
        <Route path="busca" element={<Busca />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
