import { useState } from 'react';
import { validarConsulta, type ConsultaValida, type ErroresConsulta } from '../schemas/consulta';
import type { ModoFormulario } from '../types/consulta';

export interface FocoError {
  id: number;
  campo: 'busqueda' | 'modo';
}

function esModoFormulario(valor: string): valor is ModoFormulario {
  return valor === '' || valor === 'real' || valor === 'vacio' || valor === 'error';
}

export function useFormularioConsulta() {
  const [busqueda, setBusqueda] = useState('');
  const [modo, setModo] = useState<ModoFormulario>('');
  const [errores, setErrores] = useState<ErroresConsulta>({});
  const [intento, setIntento] = useState(false);
  const [foco, setFoco] = useState<FocoError | null>(null);

  function mostrarErrores(erroresConsulta: ErroresConsulta): void {
    setErrores(erroresConsulta);
    const campo = erroresConsulta.busqueda ? 'busqueda' : erroresConsulta.modo ? 'modo' : null;

    if (!campo) {
      return;
    }

    setFoco((actual) => ({
      id: (actual?.id ?? 0) + 1,
      campo,
    }));
  }

  function sincronizarErrores(siguienteBusqueda: string, siguienteModo: string): void {
    if (!intento) {
      return;
    }

    const resultado = validarConsulta({
      busqueda: siguienteBusqueda,
      modo: siguienteModo,
    });
    setErrores(resultado.success ? {} : resultado.errores);
  }

  function cambiarBusqueda(valor: string): void {
    setBusqueda(valor);
    sincronizarErrores(valor, modo);
  }

  function cambiarModo(valor: string): void {
    if (!esModoFormulario(valor)) {
      return;
    }

    setModo(valor);
    sincronizarErrores(busqueda, valor);
  }

  function prepararEnvio(modoEvaluado: string = modo): ConsultaValida | null {
    setIntento(true);
    const resultado = validarConsulta({ busqueda, modo: modoEvaluado });

    if (!resultado.success) {
      mostrarErrores(resultado.errores);
      return null;
    }

    setErrores({});
    setBusqueda(resultado.data.busqueda);
    setModo(resultado.data.modo);
    return resultado.data;
  }

  return {
    busqueda,
    modo,
    errores,
    foco,
    cambiarBusqueda,
    cambiarModo,
    prepararEnvio,
  };
}
