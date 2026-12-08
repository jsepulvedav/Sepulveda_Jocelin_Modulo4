import { afterEach, expect, test, vi } from 'vitest';
import { fetchCryptos } from './coingecko';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('transforma una respuesta exitosa al formato de la aplicación', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      bitcoin: { usd: 64000 },
      ethereum: { usd: 3200 },
      solana: { usd: 150 },
    }),
  });
  vi.stubGlobal('fetch', fetchMock);

  const datos = await fetchCryptos();

  expect(fetchMock).toHaveBeenCalledWith(
    expect.stringContaining('https://api.coingecko.com/api/v3/simple/price'),
    expect.anything(),
  );
  expect(datos).toEqual([
    { id: 'bitcoin', name: 'Bitcoin', price: 64000 },
    { id: 'ethereum', name: 'Ethereum', price: 3200 },
    { id: 'solana', name: 'Solana', price: 150 },
  ]);
  expect(datos[0]).not.toHaveProperty('usd');
});

test('lanza un error cuando la respuesta no es exitosa', async () => {
  const json = vi.fn();
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json,
    }),
  );

  await expect(fetchCryptos()).rejects.toThrow('Error HTTP: 503');
  expect(json).not.toHaveBeenCalled();
});
