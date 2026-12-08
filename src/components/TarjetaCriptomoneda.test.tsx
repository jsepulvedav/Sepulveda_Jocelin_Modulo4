import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, test } from 'vitest';
import type { CryptoItem } from '../services/coingecko';
import { useFavoritosStore } from '../stores/favoritosStore';
import { BotonFavorito } from './BotonFavorito';
import { ContadorFavoritos } from './ContadorFavoritos';
import { TarjetaCriptomoneda } from './TarjetaCriptomoneda';

const bitcoin: CryptoItem = { id: 'bitcoin', name: 'Bitcoin', price: 100 };

function VistaFavoritos() {
  return (
    <MemoryRouter>
      <ContadorFavoritos />
      <TarjetaCriptomoneda crypto={bitcoin} seleccionada={false} onSeleccionar={() => undefined} />
      <BotonFavorito id="bitcoin" nombre="Bitcoin" />
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  useFavoritosStore.setState({ favoritos: [] });
});

test('marca y desmarca una criptomoneda y el cambio se ve en las dos vistas', async () => {
  const user = userEvent.setup();
  render(<VistaFavoritos />);

  const [marcarEnListado, marcarEnDetalle] = screen.getAllByRole('button', {
    name: 'Marcar Bitcoin como favorito',
  });

  expect(screen.getByText('0 favoritos guardados')).toBeInTheDocument();

  await user.click(marcarEnListado);

  expect(screen.getAllByRole('button', { name: 'Quitar Bitcoin de favoritos' })).toHaveLength(2);
  expect(screen.getByText('1 favorito guardado')).toBeInTheDocument();
  expect(marcarEnDetalle).toHaveAttribute('aria-pressed', 'true');

  await user.click(marcarEnDetalle);

  expect(screen.getAllByRole('button', { name: 'Marcar Bitcoin como favorito' })).toHaveLength(2);
  expect(screen.getByText('0 favoritos guardados')).toBeInTheDocument();
});
