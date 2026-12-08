import { Link } from 'react-router-dom';

export function NoEncontradaPage() {
  return (
    <section aria-labelledby="no-encontrada-titulo">
      <h2 id="no-encontrada-titulo">Página no encontrada</h2>
      <p className="status-message" role="status" data-state="inexistente">
        No existe: esta dirección no corresponde a ninguna vista de Pulso Abierto.
      </p>
      <div className="page-actions">
        <Link className="button" to="/">
          Volver a la consulta
        </Link>
      </div>
    </section>
  );
}
