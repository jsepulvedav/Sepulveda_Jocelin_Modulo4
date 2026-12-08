import { useEffect, useState } from 'react';
import {
  esCryptoId,
  fetchCryptoDetail,
  obtenerMoneda,
  type CryptoDetail,
} from '../services/coingecko';
import { esAborto } from '../utils/esAborto';

export type EstadoDetalle = 'carga' | 'resultado' | 'error' | 'inexistente';

export function useDetalleCripto(id: string | undefined) {
  const moneda = obtenerMoneda(id);
  const [estado, setEstado] = useState<EstadoDetalle>(moneda ? 'carga' : 'inexistente');
  const [detalle, setDetalle] = useState<CryptoDetail | null>(null);
  const [intento, setIntento] = useState(0);
  const [idVisto, setIdVisto] = useState(id);

  if (id !== idVisto) {
    setIdVisto(id);
    setDetalle(null);
    setEstado(esCryptoId(id) ? 'carga' : 'inexistente');
  }

  useEffect(() => {
    if (!esCryptoId(id)) {
      return;
    }

    const controlador = new AbortController();
    let activa = true;

    async function cargar(cryptoId: typeof id & string): Promise<void> {
      if (!esCryptoId(cryptoId)) {
        return;
      }

      try {
        const datos = await fetchCryptoDetail(cryptoId, controlador.signal);

        if (!activa) {
          return;
        }

        setDetalle(datos);
        setEstado('resultado');
      } catch (error) {
        if (!activa || esAborto(error)) {
          return;
        }

        setDetalle(null);
        setEstado('error');

        if (error instanceof Error) {
          console.error(error.message);
        }
      }
    }

    void cargar(id);

    return () => {
      activa = false;
      controlador.abort();
    };
  }, [id, intento]);

  function reintentar(): void {
    if (!esCryptoId(id)) {
      return;
    }

    setDetalle(null);
    setEstado('carga');
    setIntento((actual) => actual + 1);
  }

  return { moneda, estado, detalle, reintentar };
}
