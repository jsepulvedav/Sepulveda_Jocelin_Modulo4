import { Link, Outlet } from 'react-router-dom';
import { ContadorFavoritos } from './components/ContadorFavoritos';

export default function App() {
  return (
    <>
      <header>
        <h1>
          <Link to="/">Pulso Abierto</Link>
        </h1>
        <p>Aplicación de consulta de información pública en tiempo real.</p>
        <ContadorFavoritos />
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <p>
          Fuente de datos: API pública de CoinGecko. Precios expresados en dólares estadounidenses
          (USD).
        </p>
      </footer>
    </>
  );
}
