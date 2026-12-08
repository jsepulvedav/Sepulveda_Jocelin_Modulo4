import { z } from 'zod';

export const MODOS_CONSULTA = ['real', 'vacio', 'error'] as const;

export const consultaSchema = z.object({
  busqueda: z
    .string()
    .trim()
    .min(2, 'Escribe al menos 2 caracteres. Los espacios al inicio y al final no cuentan.')
    .regex(
      /^[\p{L}\s]+$/u,
      'Usa solo letras. Los números y los símbolos no forman parte de la búsqueda.',
    ),
  modo: z.enum(MODOS_CONSULTA, {
    error: 'Elige un tipo de consulta de la lista.',
  }),
});

export type ConsultaValida = z.infer<typeof consultaSchema>;

export interface ErroresConsulta {
  busqueda?: string;
  modo?: string;
}

export function validarConsulta(datos: {
  busqueda: string;
  modo: string;
}): { success: true; data: ConsultaValida } | { success: false; errores: ErroresConsulta } {
  const resultado = consultaSchema.safeParse(datos);

  if (resultado.success) {
    return { success: true, data: resultado.data };
  }

  const errores: ErroresConsulta = {};

  for (const issue of resultado.error.issues) {
    const campo = issue.path[0];

    if (campo === 'busqueda' && !errores.busqueda) {
      errores.busqueda = issue.message;
    }

    if (campo === 'modo' && !errores.modo) {
      errores.modo = issue.message;
    }
  }

  return { success: false, errores };
}
