import { useEffect, useRef, type FormEvent } from 'react';
import type { FocoError } from '../hooks/useFormularioConsulta';
import type { ErroresConsulta } from '../schemas/consulta';
import type { ModoFormulario } from '../types/consulta';

interface ControlesConsultaProps {
  busqueda: string;
  modo: ModoFormulario;
  errores: ErroresConsulta;
  deshabilitado: boolean;
  foco: FocoError | null;
  onBusquedaChange: (valor: string) => void;
  onModoChange: (modo: string) => void;
  onConsultar: () => void;
}

export function ControlesConsulta({
  busqueda,
  modo,
  errores,
  deshabilitado,
  foco,
  onBusquedaChange,
  onModoChange,
  onConsultar,
}: ControlesConsultaProps) {
  const busquedaRef = useRef<HTMLInputElement>(null);
  const modoRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (!foco) {
      return;
    }

    const destino = foco.campo === 'busqueda' ? busquedaRef.current : modoRef.current;
    destino?.focus();
  }, [foco]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onConsultar();
  }

  const busquedaDescripcion = errores.busqueda ? 'busqueda-ayuda busqueda-error' : 'busqueda-ayuda';
  const modoDescripcion = errores.modo
    ? 'tipo-consulta-ayuda tipo-consulta-error'
    : 'tipo-consulta-ayuda';

  return (
    <form className="search-form" noValidate onSubmit={handleSubmit}>
      <div className="campo">
        <label htmlFor="busqueda-cripto">Buscar por nombre</label>
        <p id="busqueda-ayuda" className="hint">
          Escribe al menos 2 letras. Los espacios de los extremos no cuentan, y el texto filtra las
          criptomonedas consultadas.
        </p>
        <input
          ref={busquedaRef}
          id="busqueda-cripto"
          type="search"
          value={busqueda}
          placeholder="Por ejemplo, Bitcoin"
          autoComplete="off"
          disabled={deshabilitado}
          aria-invalid={Boolean(errores.busqueda)}
          aria-describedby={busquedaDescripcion}
          onChange={(event) => onBusquedaChange(event.target.value)}
        />
        {errores.busqueda && (
          <p id="busqueda-error" className="field-error" role="alert">
            <span className="field-error-icon" aria-hidden="true">
              !
            </span>
            Error: {errores.busqueda}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="tipo-consulta">Tipo de consulta</label>
        <p id="tipo-consulta-ayuda" className="hint">
          La consulta real pide los precios a CoinGecko. Las otras opciones sirven para revisar el
          estado vacío y el estado de error.
        </p>
        <select
          ref={modoRef}
          id="tipo-consulta"
          value={modo}
          disabled={deshabilitado}
          aria-invalid={Boolean(errores.modo)}
          aria-describedby={modoDescripcion}
          onChange={(event) => onModoChange(event.target.value)}
        >
          <option value="">Elige un tipo de consulta</option>
          <option value="real">Consulta real</option>
          <option value="vacio">Simular consulta sin resultados</option>
          <option value="error">Simular error del servicio</option>
        </select>
        {errores.modo && (
          <p id="tipo-consulta-error" className="field-error" role="alert">
            <span className="field-error-icon" aria-hidden="true">
              !
            </span>
            Error: {errores.modo}
          </p>
        )}
      </div>

      <button type="submit" className="button" disabled={deshabilitado}>
        Consultar precios de criptomonedas
      </button>
    </form>
  );
}
