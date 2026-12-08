import { useEffect, useRef } from 'react';
import type { EstadoConsulta } from '../types/consulta';

interface MensajeEstadoProps {
  estado: EstadoConsulta;
  cantidad: number;
  onReintentar: () => void;
}

function mensajeDeEstado(estado: EstadoConsulta, cantidad: number): string {
  if (estado === 'carga') {
    return 'Carga: la solicitud está en curso. Consultando los precios actuales.';
  }

  if (estado === 'resultado') {
    const texto = cantidad === 1 ? '1 criptomoneda' : `${cantidad} criptomonedas`;
    return `Resultado: la consulta finalizó correctamente. Se muestran ${texto} con su precio en dólares estadounidenses.`;
  }

  if (estado === 'vacío') {
    return 'Vacío: la consulta finalizó correctamente, pero no hay resultados para mostrar.';
  }

  if (estado === 'error') {
    return 'Error: no pudimos conectar con el servicio de criptomonedas. El botón Volver a intentar repite la consulta.';
  }

  return 'Inicial: todavía no se realizó una consulta. Usa el botón para ver el precio de Bitcoin, Ethereum y Solana.';
}

export function MensajeEstado({ estado, cantidad, onReintentar }: MensajeEstadoProps) {
  const reintentoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (estado === 'error') {
      reintentoRef.current?.focus();
    }
  }, [estado]);

  return (
    <>
      <p
        id="status-message"
        className="status-message"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-state={estado}
      >
        {mensajeDeEstado(estado, cantidad)}
      </p>
      {estado === 'error' && (
        <div className="status-actions">
          <button ref={reintentoRef} type="button" className="button" onClick={onReintentar}>
            Volver a intentar
          </button>
        </div>
      )}
    </>
  );
}
