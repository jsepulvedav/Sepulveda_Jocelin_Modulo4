import { Link, useParams } from 'react-router-dom';
import { BotonFavorito } from '../components/BotonFavorito';
import { useDetalleCripto } from '../hooks/useDetalleCripto';

const formateadorPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formateadorCapital = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  maximumFractionDigits: 0,
});

const formateadorCambio = new Intl.NumberFormat('es-AR', {
  signDisplay: 'exceptZero',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formateadorFecha = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function textoCambio(valor: number): string {
  const sentido = valor > 0 ? 'alza' : valor < 0 ? 'baja' : 'sin cambio';
  return `${formateadorCambio.format(valor)} % (${sentido})`;
}

export function DetalleCriptoPage() {
  const { id } = useParams();
  const { moneda, estado, detalle, reintentar } = useDetalleCripto(id);
  const titulo = detalle?.name ?? moneda?.name ?? 'Criptomoneda no encontrada';

  return (
    <section aria-labelledby="detalle-titulo" aria-busy={estado === 'carga'}>
      <h2 id="detalle-titulo">{titulo}</h2>

      {estado === 'inexistente' && (
        <p className="status-message" role="status" data-state="inexistente">
          No existe: «{id ?? ''}» no es una criptomoneda admitida. Puedes consultar Bitcoin,
          Ethereum o Solana.
        </p>
      )}

      {estado === 'carga' && (
        <p className="status-message" role="status" aria-live="polite" data-state="carga">
          Carga: consultando el detalle de {moneda?.name ?? 'la criptomoneda'}.
        </p>
      )}

      {estado === 'error' && (
        <p className="status-message" role="status" aria-live="polite" data-state="error">
          Error: no pudimos obtener el detalle de {moneda?.name ?? 'la criptomoneda'}. El botón
          Volver a intentar repite la consulta.
        </p>
      )}

      {estado === 'resultado' && detalle && (
        <>
          <p className="status-message" role="status" aria-live="polite" data-state="resultado">
            Resultado: estos datos de {detalle.name} se consultaron de nuevo para esta página.
          </p>
          <dl className="detalle-lista">
            <div>
              <dt>Identificador</dt>
              <dd>{detalle.id}</dd>
            </div>
            <div>
              <dt>Precio actual</dt>
              <dd>{formateadorPrecio.format(detalle.price)}</dd>
            </div>
            <div>
              <dt>Capitalización de mercado</dt>
              <dd>{formateadorCapital.format(detalle.marketCap)}</dd>
            </div>
            <div>
              <dt>Variación en 24 horas</dt>
              <dd>{textoCambio(detalle.change24h)}</dd>
            </div>
            <div>
              <dt>Última actualización</dt>
              <dd>{formateadorFecha.format(new Date(detalle.updatedAt * 1000))}</dd>
            </div>
          </dl>
        </>
      )}

      <div className="page-actions">
        {moneda && <BotonFavorito id={moneda.id} nombre={moneda.name} />}
        {estado === 'error' && (
          <button type="button" className="button" onClick={reintentar}>
            Volver a intentar
          </button>
        )}
        <Link className="button" to="/">
          Volver a la consulta
        </Link>
      </div>
    </section>
  );
}
