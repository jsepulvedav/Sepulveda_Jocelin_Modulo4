import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface FavoritosStore {
  favoritos: string[];
  alternarFavorito: (id: string) => void;
}

export const useFavoritosStore = create<FavoritosStore>()(
  persist(
    (set) => ({
      favoritos: [],
      alternarFavorito: (id) =>
        set((estado) => ({
          favoritos: estado.favoritos.includes(id)
            ? estado.favoritos.filter((favoritoId) => favoritoId !== id)
            : [...estado.favoritos, id],
        })),
    }),
    { name: 'pulso-abierto-favoritos' },
  ),
);

export function seleccionarEsFavorito(id: string) {
  return (estado: FavoritosStore) => estado.favoritos.includes(id);
}

export function seleccionarCantidadFavoritos(estado: FavoritosStore): number {
  return estado.favoritos.length;
}

export function seleccionarAlternarFavorito(estado: FavoritosStore): (id: string) => void {
  return estado.alternarFavorito;
}
