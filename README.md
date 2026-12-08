# Pulso Abierto — Consulta de criptomonedas

Pulso Abierto consulta el precio actual de Bitcoin, Ethereum y Solana en dólares estadounidenses, usando la API pública de CoinGecko. La persona usuaria inicia la consulta desde un formulario, ve cada moneda en una tarjeta y puede abrir su detalle, marcar favoritos y volver a encontrarlos después de recargar.

Aplicación publicada: https://sepulveda-jocelin-modulo4.vercel.app

## Tecnologías

- React 19 y TypeScript
- Vite
- React Router
- Zustand, con persistencia de favoritos en el navegador
- Zod, para validar el formulario y la respuesta de la API
- Vitest y Testing Library
- ESLint y Prettier

La aplicación no usa variables de entorno. CoinGecko se consulta sin clave.

## Instalación

Desde la carpeta del proyecto:

```bash
npm install
```

## Comandos

```bash
npm run dev        # servidor de desarrollo en http://localhost:5173/
npm run test       # pruebas automatizadas
npm run lint       # revisión con ESLint
npm run build      # comprueba los tipos y genera la versión de producción en dist/
npm run preview    # sirve en local la versión generada en dist/
```

El build de Vercel usa `npm run build` y publica el directorio `dist`.

## API utilizada

- Nombre: CoinGecko
- Endpoint del listado: https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd
- Método: GET
- Parámetros:
  - ids: qué criptomonedas se consultan. El valor usado es `bitcoin,ethereum,solana`.
  - vs_currencies: en qué moneda se expresa el precio. El valor usado es `usd`.
- Propiedad de la respuesta que se utiliza: `usd`, dentro de cada criptomoneda (`bitcoin.usd`, `ethereum.usd` y `solana.usd`).

## Estados de la interfaz

- Inicial: al abrir la página, antes de hacer una consulta.
- Carga: mientras la solicitud está en curso. El formulario queda deshabilitado.
- Resultado: con la opción Consulta real. El texto de búsqueda filtra las tarjetas de Bitcoin, Ethereum y Solana.
- Vacío: con la opción Simular consulta sin resultados.
- Error: con la opción Simular error del servicio, o si la API falla. El botón Volver a intentar repite la consulta real.

## Mejora de mantenibilidad

- Problema: la función `esAborto`, que reconoce una consulta cancelada al salir de la vista, estaba repetida en `useConsultaCripto` y en `useDetalleCripto`.
- Cambio: quedó en `src/utils/esAborto.ts`. Los dos hooks la importan. Cancelar la solicitud al cambiar de vista sigue igual.
- Comprobación: `npm run test` (6 pruebas), `npm run lint` y `npm run typecheck` terminaron sin errores. En el navegador, el detalle de Ethereum cargó y, al volver al listado, seguía indicado «1 favorito guardado».

## Verificación final

- Pruebas ejecutadas: `npm run test` (6 pruebas en 4 archivos) y `npm run lint` terminaron sin errores.
- Build generado correctamente: `npm run build` creó la versión de producción en `dist/`.
- Preview comprobado: `npm run preview` sirvió esa versión en local. Cargó la aplicación, consultó precios, navegó, conservó un favorito y no mostró errores bloqueantes en la consola.
- Despliegue realizado: https://sepulveda-jocelin-modulo4.vercel.app, vinculado al repositorio `jsepulvedav/Sepulveda_Jocelin_Modulo4`.
- Fecha de verificación: 8 de diciembre de 2026.
