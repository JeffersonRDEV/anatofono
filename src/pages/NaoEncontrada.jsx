import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Vazio } from '../components/Ui.jsx';

export default function NaoEncontrada() {
  return (
    <div className="pagina">
      <Vazio titulo="Página não encontrada" icone={Compass}>
        <p>O endereço não existe ou o conteúdo ainda não foi cadastrado.</p>
        <Link to="/" className="btn btn-primario">Voltar ao Dashboard</Link>
      </Vazio>
    </div>
  );
}
