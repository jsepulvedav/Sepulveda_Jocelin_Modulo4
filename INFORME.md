# Informe de la actividad

Pulso Abierto ya consultaba Bitcoin, Ethereum y Solana, filtraba el listado y marcaba una moneda solo dentro de esa página. En esta actividad clasifiqué esos datos, dejé en Zustand únicamente los favoritos y comprobé la persistencia, los estados de la consulta y las pruebas.

## Plan de trabajo

1. Revisar la aplicación de la Actividad 2 y decidir, dato por dato, si corresponde a estado local, estado compartido entre componentes próximos, estado global o dato derivado.
2. Instalar Zustand y crear un store tipado con la colección de identificadores y la acción `alternarFavorito`, actualizada de forma inmutable.
3. Usar ese store en el listado, en el detalle y en el contador del encabezado. Cada componente lee solo lo que necesita, con un selector.
4. Mantener el acceso a CoinGecko en `src/services/coingecko.ts`: `fetch`, comprobación de `response.ok`, lectura del JSON y transformación al formato de la interfaz.
5. Conservar en cada vista los estados de carga, resultado, ausencia de datos y error, con el botón Volver a intentar. Mientras una consulta está en curso, el formulario queda deshabilitado; si la vista cambia, la solicitud anterior se cancela.
6. Persistir solo los favoritos con el middleware `persist` de Zustand y comprobar el comportamiento al recargar.
7. Configurar Vitest y Testing Library, y cubrir favoritos, consulta exitosa, error con reintento y el servicio, sin llamar a CoinGecko.
8. Reproducir un favorito que no se reflejaba en la otra vista, registrar la evidencia y dejar la corrección comprobada.

## 1. Dónde vive cada dato

| Dato | Dónde se utiliza | Ubicación elegida | Justificación |
| --- | --- | --- | --- |
| Término de búsqueda o filtro | Campo «Buscar por nombre» y texto «n de total coinciden con el filtro», ambos en la página de consulta | Estado compartido entre componentes próximos | El formulario y la lista están en la misma página. El valor vive en `useFormularioConsulta` y baja por props. El detalle no lo necesita. |
| Favoritos | Tarjeta del listado, botón del detalle y contador del encabezado | Estado global (Zustand) | Las dos rutas y el encabezado tienen que ver y modificar la misma selección, también después de cambiar de página. |
| Apertura o marca temporal | Botón «Marcar en esta consulta» y el texto «Marcada: …» del listado | Estado compartido entre componentes próximos | `seleccionadaId` vive en `useConsultaCripto`. Sirve para resaltar una tarjeta durante esa consulta y se pierde al salir de la página. |
| Datos recuperados desde la API | Tarjetas del listado y ficha del detalle | Estado local de cada vista | Cada página hace su propia consulta. El listado guarda `cryptos` y el detalle guarda `detalle`. |
| Estado de carga y error | Mensaje de estado, formulario deshabilitado y ficha de detalle | Estado local de cada vista | Describen la solicitud que está en curso en esa pantalla. El listado usa `inicial`, `carga`, `resultado`, `vacío` y `error`. El detalle usa `carga`, `resultado`, `error` e `inexistente`. |
| Cantidad de resultados visibles | Texto «1 de 3 coinciden con el filtro» | Dato derivado | Se calcula al renderizar: `cryptos` filtrados por el término. No hay otro `useState` para ese número. |
| Cantidad de favoritos | Encabezado («0 favoritos guardados», «1 favorito guardado») | Dato derivado | El selector `seleccionarCantidadFavoritos` devuelve `favoritos.length`. El store no guarda un contador aparte. |

## 2. Store de favoritos

El store está en `src/stores/favoritosStore.ts`. Tiene `favoritos: string[]` y `alternarFavorito`. Si el identificador ya está, `filter` arma una colección nueva sin ese id. Si no está, se agrega con una copia (`[...estado.favoritos, id]`).

Los selectores quedan separados:

- la tarjeta y el detalle preguntan solo si su id está en la colección;
- leen la acción `alternarFavorito` por su cuenta;
- el encabezado pregunta únicamente la cantidad.

`BotonFavorito` se usa en `TarjetaCriptomoneda` y en `DetalleCriptoPage`. Ninguna de las dos páginas recibe la lista de favoritos por props. Al marcar Bitcoin en el detalle, el contador del encabezado pasó a «1 favorito guardado». Después de consultar el listado, la tarjeta de Bitcoin ya decía «Quitar Bitcoin de favoritos». Al quitarlo en el listado, el contador volvió a 0.

## 3. Servicio y estados de la consulta

`solicitarJson` concentra el `fetch`, la comprobación de `response.ok` y la lectura del JSON. `fetchCryptos` y `fetchCryptoDetail` validan esa respuesta y la convierten al formato de la aplicación: `usd` pasa a `price`, y los nombres salen del catálogo interno. La dirección de CoinGecko queda en `src/services/coingecko.ts`. Las páginas y los componentes importan las funciones y los tipos, no la URL.

La interfaz sigue distinguiendo las situaciones de la consulta:

- inicial, antes de consultar;
- carga, con el formulario deshabilitado para no disparar otra solicitud encima;
- resultado, con las tarjetas;
- vacío, con el mensaje de ausencia de datos;
- error, con el texto «no pudimos conectar con el servicio de criptomonedas» y el botón Volver a intentar.

En el detalle, el botón de reintento vuelve a pedir esa criptomoneda. Si la persona cambia de id, o lanza otra consulta, el efecto anterior se cancela con `AbortController` y se ignora su resultado.

En el navegador comprobé la carga, el resultado de la consulta real, el error simulado y la recuperación: Volver a intentar dejó el mensaje de error y mostró las tres criptomonedas.

## 4. Persistencia

El store usa `persist` con la clave `pulso-abierto-favoritos`. Como el store solo contiene favoritos, esa clave guarda la colección y no hace falta un recorte extra. La carga, el error, el filtro y la marca temporal siguen en los hooks de cada página, así que no entran en `localStorage`.

Registro del almacenamiento, leído con `localStorage.getItem('pulso-abierto-favoritos')`:

| Momento | Qué se veía | Contenido guardado |
| --- | --- | --- |
| Después de marcar Bitcoin en el detalle | Botón «Quitar Bitcoin de favoritos» y encabezado «1 favorito guardado» | `{"state":{"favoritos":["bitcoin"]},"version":0}` |
| Después de recargar `/criptomonedas/bitcoin` | El botón seguía presionado y el encabezado seguía en «1 favorito guardado» | La misma entrada |
| Después de quitar el favorito en el listado | Botón «Marcar Bitcoin como favorito» y encabezado «0 favoritos guardados» | `{"state":{"favoritos":[]},"version":0}` |
| Después de volver a abrir el detalle | El botón seguía en «Marcar Bitcoin como favorito» | `{"state":{"favoritos":[]},"version":0}` |
| Con la consulta en estado de error | Mensaje de error en pantalla | `{"state":{"favoritos":[]},"version":0}` |

El JSON del error no incluye `carga`, `error` ni los precios. Al recargar, la consulta vuelve a empezar en estado inicial; la selección de favoritos es lo que permanece.

Capturas, con el encabezado y el botón en la misma imagen:

- Antes de recargar, Bitcoin está marcado: el encabezado dice «1 favorito guardado» y el botón dice «Quitar Bitcoin de favoritos». `capturas/antes-recarga-completa.png`.
- Después de recargar, la selección sigue igual. `capturas/despues-recarga-completa.png`.

## 5. Pruebas

Configuré Vitest con jsdom y Testing Library. El comando es `npm test`.

Las pruebas no llaman a CoinGecko. En los componentes se reemplaza `fetchCryptos` o `fetchCryptoDetail`. En el servicio se reemplaza `fetch`.

| Caso | Archivo | Qué comprueba |
| --- | --- | --- |
| A. Favoritos | `src/components/TarjetaCriptomoneda.test.tsx` y `src/pages/DetalleCriptoPage.test.tsx` | Un clic marca y otro desmarca. El botón cambia de nombre y `aria-pressed`. El contador y el otro botón del mismo id cambian junto con él. |
| B. Consulta | `src/pages/ConsultaPage.test.tsx` | Aparece «Carga:» y, al resolver la respuesta simulada, el encabezado Bitcoin y el mensaje de resultado. |
| C. Error y reintento | `src/pages/ConsultaPage.test.tsx` | Con `fetch` rechazado aparece el mensaje de error y Volver a intentar. El segundo intento muestra el resultado. |
| D. Servicio | `src/services/coingecko.test.ts` | Una respuesta con `ok: true` y campos `usd` vuelve como `{ id, name, price }`. Una respuesta con `ok: false` lanza `Error HTTP: 503` y no lee el cuerpo. |

Las búsquedas usan el rol y el nombre accesible (`getByRole`, `getByLabelText`). Los clics pasan por `user-event`.

## 6. Problema reproducido

1. **Situación.** Dejé el botón de favorito del detalle con un `useState` propio, para que el texto cambiara dentro de esa página, y reproduje el recorrido en `/criptomonedas/bitcoin`. Partí de cero favoritos y presioné «Marcar Bitcoin como favorito».
2. **Qué esperaba.** Al marcar, Bitcoin quedara guardado. El contador debía pasar a «1 favorito guardado» y el botón debía ofrecer quitarlo, porque ya estaba marcado.
3. **Qué ocurrió.** El botón del detalle sí cambió su etiqueta a «Quitar Bitcoin de favoritos». Esa etiqueta significa que, para esa página, Bitcoin ya era favorito. El encabezado, en cambio, siguió en «0 favoritos guardados». El cero habría sido correcto si yo hubiera quitado el favorito. En este paso lo estaba agregando, así que el contador tenía que subir a 1.
4. **Evidencia.** En el almacenamiento del navegador, `localStorage.getItem('pulso-abierto-favoritos')` devolvió `null`. En `capturas/contador-en-cero-completa.png` se ven juntos el encabezado en «0 favoritos guardados» y el botón «Quitar Bitcoin de favoritos».
5. **Hipótesis.** El detalle tenía su propia fuente de verdad y no ejecutaba `alternarFavorito`, así que el store y el encabezado no se enteraban.
6. **Cambio.** El detalle volvió a usar `BotonFavorito`, que lee `seleccionarEsFavorito` y llama a `alternarFavorito`. Sumé al test del detalle la comprobación del contador, porque mirar solo el botón de la misma página no alcanzaba para detectar este fallo.
7. **Comprobación.** Al marcar de nuevo, el encabezado pasó a «1 favorito guardado» y el almacenamiento quedó en `{"state":{"favoritos":["bitcoin"]},"version":0}`. Recargué la página y la selección siguió. En el listado, la tarjeta de Bitcoin también mostraba «Quitar Bitcoin de favoritos», porque seguía marcado. Al quitarlo ahí, el contador volvió a «0 favoritos guardados», que es el resultado correcto cuando la colección queda vacía. Después de recargar el detalle, el botón decía «Marcar Bitcoin como favorito». `npm test` quedó en 6 pruebas aprobadas.
