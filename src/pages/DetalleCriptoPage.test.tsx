import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
import { ContadorFavoritos } from '../components/ContadorFavoritos';
import { fetchCryptoDetail } from '../services/coingecko';
import { useFavoritosStore } from '../stores/favoritosStore';
import { DetalleCriptoPage } from './DetalleCriptoPage';

vi.mock('../services/coingecko', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/coingecko')>();
  return {
    ...actual,
    fetchCryptoDetail: vi.fn(),
  };
});

beforeEach(() => {
  localStorage.clear();
  useFavoritosStore.setState({ favoritos: [] });
  vi.mocked(fetchCryptoDetail).mockResolvedValue({
    id: 'bitcoin',
    name: 'Bitcoin',
    price: 64000,
    marketCap: 1000,
    change24h: 1.5,
    updatedAt: 1_700_000_000,
  });
});

test('permite marcar y quitar el favorito desde el detalle', async () => {
  const user = userEvent.setup();

  render(
    <>
      <ContadorFavoritos />
      <MemoryRouter initialEntries={['/criptomonedas/bitcoin']}>
        <Routes>
          <Route path="/criptomonedas/:id" element={<DetalleCriptoPage />} />
        </Routes>
      </MemoryRouter>
    </>,
  );

  expect(screen.getByText('0 favoritos guardados')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Marcar Bitcoin como favorito' }));

  expect(screen.getByRole('button', { name: 'Quitar Bitcoin de favoritos' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.getByText('1 favorito guardado')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Quitar Bitcoin de favoritos' }));

  expect(screen.getByRole('button', { name: 'Marcar Bitcoin como favorito' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  expect(screen.getByText('0 favoritos guardados')).toBeInTheDocument();
});
