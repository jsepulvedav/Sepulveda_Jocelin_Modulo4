import { Link } from 'react-router-dom';
import type { CryptoItem } from '../services/coingecko';
import { BotonFavorito } from './BotonFavorito';

interface TarjetaCriptomonedaProps {
  crypto: CryptoItem;
  seleccionada: boolean;
  onSeleccionar: (id: CryptoItem['id']) => void;
}

const formateador = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function TarjetaCriptomoneda({
  crypto,
  seleccionada,
  onSeleccionar,
}: TarjetaCriptomonedaProps) {
  return (
    <article className={seleccionada ? 'crypto-card crypto-card--seleccionada' : 'crypto-card'}>
      <h3>{crypto.name}</h3>
      <p>Precio actual: {formateador.format(crypto.price)}</p>
      {seleccionada && <p className="marca-nota">Marcada temporalmente.</p>}
      <div className="card-actions">
        <Link className="button" to={`/criptomonedas/${crypto.id}`}>
          Ver detalle de {crypto.name}
        </Link>
        <button
          type="button"
          className="button button-secondary"
          aria-pressed={seleccionada}
          onClick={() => onSeleccionar(crypto.id)}
        >
          {seleccionada ? 'Quitar marca' : 'Marcar en esta consulta'}
        </button>
        <BotonFavorito id={crypto.id} nombre={crypto.name} />
      </div>
    </article>
  );
}
