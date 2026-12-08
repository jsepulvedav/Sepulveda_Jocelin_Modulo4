import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchCryptos, type CryptoItem } from '../services/coingecko';
import { ConsultaPage } from './ConsultaPage';

vi.mock('../services/coingecko', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/coingecko')>();
  return {
    ...actual,
    fetchCryptos: vi.fn(),
  };
});

const criptos: CryptoItem[] = [
  { id: 'bitcoin', name: 'Bitcoin', price: 64000 },
  { id: 'ethereum', name: 'Ethereum', price: 3200 },
  { id: 'solana', name: 'Solana', price: 150 },
];

function renderConsulta() {
  render(
    <MemoryRouter>
      <ConsultaPage />
    </MemoryRouter>,
  );
}

async function enviarConsulta(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Buscar por nombre'), 'Bitcoin');
  await user.selectOptions(screen.getByLabelText('Tipo de consulta'), 'real');
  await user.click(screen.getByRole('button', { name: 'Consultar precios de criptomonedas' }));
}

beforeEach(() => {
  vi.mocked(fetchCryptos).mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('muestra la carga y después el resultado de la consulta', async () => {
  let resolver: (datos: CryptoItem[]) => void = () => undefined;
  vi.mocked(fetchCryptos).mockImplementation(
    () =>
      new Promise((resolve) => {
        resolver = resolve;
      }),
  );

  const user = userEvent.setup();
  renderConsulta();
  await enviarConsulta(user);

  expect(screen.getByRole('status')).toHaveTextContent(/Carga:/);

  resolver(criptos);

  expect(await screen.findByRole('heading', { name: 'Bitcoin' })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/Resultado:/);
  expect(screen.queryByRole('heading', { name: 'Ethereum' })).not.toBeInTheDocument();
  expect(screen.getByText('1 de 3 coinciden con el filtro.')).toBeInTheDocument();
});

test('informa el error de la consulta y permite reintentar', async () => {
  vi.mocked(fetchCryptos)
    .mockRejectedValueOnce(new Error('fallo de red'))
    .mockResolvedValueOnce(criptos);

  const user = userEvent.setup();
  renderConsulta();
  await enviarConsulta(user);

  expect(
    await screen.findByText(/no pudimos conectar con el servicio de criptomonedas/i),
  ).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/Error:/);

  await user.click(screen.getByRole('button', { name: 'Volver a intentar' }));

  expect(await screen.findByRole('heading', { name: 'Bitcoin' })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/Resultado:/);
  expect(screen.queryByRole('button', { name: 'Volver a intentar' })).not.toBeInTheDocument();
});
