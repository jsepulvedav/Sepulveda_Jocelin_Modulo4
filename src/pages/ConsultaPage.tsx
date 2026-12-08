import { ColeccionResultados } from '../components/ColeccionResultados';
import { ControlesConsulta } from '../components/ControlesConsulta';
import { MensajeEstado } from '../components/MensajeEstado';
import { useConsultaCripto } from '../hooks/useConsultaCripto';
import { useFormularioConsulta } from '../hooks/useFormularioConsulta';

export function ConsultaPage() {
  const formulario = useFormularioConsulta();
  const consulta = useConsultaCripto(formulario.busqueda);

  function enviar(modo: string = formulario.modo): void {
    const datos = formulario.prepararEnvio(modo);
    if (!datos) {
      return;
    }

    consulta.consultar(datos.modo);
  }

  return (
    <>
      <section aria-labelledby="search-section-title">
        <h2 id="search-section-title">Consultar mercado</h2>
        <ControlesConsulta
          busqueda={formulario.busqueda}
          modo={formulario.modo}
          errores={formulario.errores}
          deshabilitado={consulta.estado === 'carga'}
          foco={formulario.foco}
          onBusquedaChange={formulario.cambiarBusqueda}
          onModoChange={formulario.cambiarModo}
          onConsultar={() => enviar()}
        />
      </section>

      <section aria-labelledby="status-title">
        <h2 id="status-title">Estado de la consulta</h2>
        <MensajeEstado
          estado={consulta.estado}
          cantidad={consulta.cryptos.length}
          onReintentar={() => enviar('real')}
        />
      </section>

      <section aria-labelledby="results-title">
        <h2 id="results-title">Resultados</h2>
        <div id="results" aria-busy={consulta.estado === 'carga'}>
          <ColeccionResultados
            estado={consulta.estado}
            criptos={consulta.criptosVisibles}
            total={consulta.cryptos.length}
            busqueda={formulario.busqueda}
            seleccionadaId={consulta.seleccionadaId}
            nombreMarcada={consulta.criptomonedaMarcada?.name ?? null}
            onSeleccionar={consulta.marcar}
          />
        </div>
      </section>
    </>
  );
}
