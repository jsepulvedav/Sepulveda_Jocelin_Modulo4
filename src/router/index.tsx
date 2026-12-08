import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from '../App';
import { ConsultaPage } from '../pages/ConsultaPage';
import { DetalleCriptoPage } from '../pages/DetalleCriptoPage';
import { NoEncontradaPage } from '../pages/NoEncontradaPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<ConsultaPage />} />
          <Route path="/criptomonedas/:id" element={<DetalleCriptoPage />} />
          <Route path="*" element={<NoEncontradaPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
