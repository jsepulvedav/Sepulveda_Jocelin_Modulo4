import { seleccionarCantidadFavoritos, useFavoritosStore } from '../stores/favoritosStore';

export function ContadorFavoritos() {
  const cantidad = useFavoritosStore(seleccionarCantidadFavoritos);
  const texto = cantidad === 1 ? '1 favorito guardado' : `${cantidad} favoritos guardados`;

  return (
    <p className="contador-favoritos" aria-live="polite">
      {texto}
    </p>
  );
}
