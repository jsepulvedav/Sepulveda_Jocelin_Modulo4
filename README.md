# Pulso Abierto — Consulta de criptomonedas

## Descripcion

Pulso Abierto consulta el precio actual de Bitcoin, Ethereum y Solana en dolares estadounidenses, usando la API publica de CoinGecko. La persona usuaria inicia la consulta con un boton y ve cada moneda en una tarjeta, con su nombre y su precio en USD. Sirve para mirar desplegar desde el celular o desde una computadora, y también para saber si la consulta esta en curso, si no hubo resultados o si el servicio fallo.

## API utilizada

- Nombre: CoinGecko
- Endpoint consultado: https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd
- Método: GET
- Parámetros:
  - ids: qué criptomonedas se consultan. El valor usado es `bitcoin,ethereum,solana`.
  - vs_currencies: en qué moneda se expresa el precio. El valor usado es `usd` (dólares estadounidenses).
- Propiedad de la respuesta que se utiliza: `usd`, dentro de cada criptomoneda (`bitcoin.usd`, `ethereum.usd` y `solana.usd`). De ese campo sale el precio que se muestra en pantalla.

## Instalacion

Desde la carpeta del proyecto, ejecuta:

```bash
npm install
```

Esto instala todas las dependencias necesarias (TypeScript, Vite, ESLint y Prettier) a partir de `package.json` y `package-lock.json`.

## Ejecución

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación queda disponible en http://localhost:5173/ (o el puerto que indique la terminal, si el 5173 está ocupado).

Otros comandos disponibles:

```bash
npm run test       # ejecuta las pruebas automatizadas
npm run typecheck  # comprueba los tipos con TypeScript, sin generar archivos
npm run lint       # revisa el código con ESLint
npm run format     # aplica el formato de Prettier
npm run build      # comprueba los tipos y genera la versión de producción en dist/
npm run preview    # sirve en local la versión generada en dist/
```

## Estados de la interfaz

La aplicación contempla los siguientes estados: inicial, carga, resultado, vacío y error.

- Inicial: al abrir la página, antes de hacer una consulta.
- Carga: mientras la solicitud está en curso. El botón y las opciones quedan deshabilitados para no enviarla dos veces.
- Resultado: con la opción Consulta real. Se ven las tarjetas de Bitcoin, Ethereum y Solana.
- Vacío: con la opción Simular consulta sin resultados. Si la API responde bien, siempre trae las tres monedas, por eso este estado se simula desde el formulario.
- Error: con la opción Simular error del servicio, o si la API falla de verdad. Aparece el botón Volver a intentar, que repite la consulta real.

## Mejora de mantenibilidad

- Problema: la función `esAborto`, que reconoce una consulta cancelada al salir de la vista, estaba repetida en `useConsultaCripto` y en `useDetalleCripto`.
- Cambio: quedó en `src/utils/esAborto.ts`. Los dos hooks la importan. Cancelar la solicitud al cambiar de vista sigue igual.
- Comprobación: `npm run test` (6 pruebas), `npm run lint` y `npm run typecheck` terminaron sin errores. En el navegador, el detalle de Ethereum cargó y, al volver al listado, seguía indicado «1 favorito guardado».

## Capturas

Las capturas de pantalla (vista móvil, vista de escritorio y los cuatro estados de la interfaz) se encuentran en la carpeta `/capturas` incluida en el .zip de entrega.
