import {
  seleccionarAlternarFavorito,
  seleccionarEsFavorito,
  useFavoritosStore,
} from '../stores/favoritosStore';

interface BotonFavoritoProps {
  id: string;
  nombre: string;
}

export function BotonFavorito({ id, nombre }: BotonFavoritoProps) {
  const esFavorito = useFavoritosStore(seleccionarEsFavorito(id));
  const alternarFavorito = useFavoritosStore(seleccionarAlternarFavorito);

  return (
    <button
      type="button"
      className="button button-secondary button-favorito"
      aria-pressed={esFavorito}
      onClick={() => alternarFavorito(id)}
    >
      {esFavorito ? `Quitar ${nombre} de favoritos` : `Marcar ${nombre} como favorito`}
    </button>
  );
}
