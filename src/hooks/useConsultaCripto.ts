import { useEffect, useState } from 'react';
import { fetchCryptos, type CryptoItem } from '../services/coingecko';
import type { EstadoConsulta, ModoConsulta } from '../types/consulta';
import { esAborto } from '../utils/esAborto';

interface SolicitudConsulta {
  id: number;
  modo: ModoConsulta;
}

function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('La consulta fue cancelada.', 'AbortError'));
      return;
    }

    const timeoutId = window.setTimeout(() => {
      signal.removeEventListener('abort', cancelar);
      resolve();
    }, ms);

    function cancelar() {
      window.clearTimeout(timeoutId);
      reject(new DOMException('La consulta fue cancelada.', 'AbortError'));
    }

    signal.addEventListener('abort', cancelar, { once: true });
  });
}

export function useConsultaCripto(busqueda: string) {
  const [estado, setEstado] = useState<EstadoConsulta>('inicial');
  const [cryptos, setCryptos] = useState<CryptoItem[]>([]);
  const [seleccionadaId, setSeleccionadaId] = useState<CryptoItem['id'] | null>(null);
  const [solicitud, setSolicitud] = useState<SolicitudConsulta | null>(null);

  useEffect(() => {
    if (!solicitud) {
      return;
    }

    const controlador = new AbortController();
    let activa = true;
    const modoConsulta = solicitud.modo;

    async function ejecutar(): Promise<void> {
      try {
        if (modoConsulta === 'error') {
          await esperar(800, controlador.signal);
          throw new Error('Simulación de error del servicio');
        }

        const datos = modoConsulta === 'vacio' ? [] : await fetchCryptos(controlador.signal);

        if (modoConsulta === 'vacio') {
          await esperar(800, controlador.signal);
        }

        if (!activa) {
          return;
        }

        if (datos.length === 0) {
          setCryptos([]);
          setEstado('vacío');
          return;
        }

        setCryptos(datos);
        setEstado('resultado');
      } catch (error) {
        if (!activa || esAborto(error)) {
          return;
        }

        setCryptos([]);
        setEstado('error');

        if (error instanceof Error) {
          console.error(error.message);
        }
      }
    }

    void ejecutar();

    return () => {
      activa = false;
      controlador.abort();
    };
  }, [solicitud]);

  const termino = busqueda.trim().toLocaleLowerCase('es');
  const criptosVisibles = cryptos.filter((crypto) =>
    crypto.name.toLocaleLowerCase('es').includes(termino),
  );
  const criptomonedaMarcada = cryptos.find((crypto) => crypto.id === seleccionadaId) ?? null;

  function consultar(modoConsulta: ModoConsulta): void {
    setSeleccionadaId(null);
    setCryptos([]);
    setEstado('carga');
    setSolicitud((actual) => ({
      id: (actual?.id ?? 0) + 1,
      modo: modoConsulta,
    }));
  }

  function marcar(id: CryptoItem['id']): void {
    setSeleccionadaId((actual) => (actual === id ? null : id));
  }

  return {
    estado,
    cryptos,
    criptosVisibles,
    seleccionadaId,
    criptomonedaMarcada,
    consultar,
    marcar,
  };
}
