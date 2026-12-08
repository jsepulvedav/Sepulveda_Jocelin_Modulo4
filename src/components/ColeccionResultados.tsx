import type { CryptoItem } from '../services/coingecko';
import type { EstadoConsulta } from '../types/consulta';
import { TarjetaCriptomoneda } from './TarjetaCriptomoneda';

interface ColeccionResultadosProps {
  estado: EstadoConsulta;
  criptos: CryptoItem[];
  total: number;
  busqueda: string;
  seleccionadaId: CryptoItem['id'] | null;
  nombreMarcada: string | null;
  onSeleccionar: (id: CryptoItem['id']) => void;
}

export function ColeccionResultados({
  estado,
  criptos,
  total,
  busqueda,
  seleccionadaId,
  nombreMarcada,
  onSeleccionar,
}: ColeccionResultadosProps) {
  if (estado === 'inicial') {
    return (
      <p className="results-placeholder">Los precios van a aparecer aquí después de la consulta.</p>
    );
  }

  if (estado !== 'resultado') {
    return null;
  }

  const filtroActivo = busqueda.trim().length > 0;

  return (
    <>
      {nombreMarcada && <p className="seleccion-actual">Marcada: {nombreMarcada}.</p>}
      {filtroActivo && (
        <p className="hint">
          {criptos.length} de {total} coinciden con el filtro.
        </p>
      )}
      {criptos.length === 0 ? (
        <p className="results-placeholder">Ninguna criptomoneda coincide con el filtro.</p>
      ) : (
        <div className="crypto-grid">
          {criptos.map((crypto) => (
            <TarjetaCriptomoneda
              key={crypto.id}
              crypto={crypto}
              seleccionada={crypto.id === seleccionadaId}
              onSeleccionar={onSeleccionar}
            />
          ))}
        </div>
      )}
    </>
  );
}
