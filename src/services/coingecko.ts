import { z } from 'zod';

export interface CryptoPrice {
  usd: number;
}

export interface CryptoResponse {
  bitcoin: CryptoPrice;
  ethereum: CryptoPrice;
  solana: CryptoPrice;
}

export interface CryptoItem {
  id: keyof CryptoResponse;
  name: string;
  price: number;
}

export type CryptoId = keyof CryptoResponse;

export interface CryptoDetail {
  id: CryptoId;
  name: string;
  price: number;
  marketCap: number;
  change24h: number;
  updatedAt: number;
}

const cryptoPriceSchema = z.object({
  usd: z.number().finite(),
});

const cryptoResponseSchema = z.object({
  bitcoin: cryptoPriceSchema,
  ethereum: cryptoPriceSchema,
  solana: cryptoPriceSchema,
});

export const MONEDAS = [
  { id: 'bitcoin', name: 'Bitcoin' },
  { id: 'ethereum', name: 'Ethereum' },
  { id: 'solana', name: 'Solana' },
] as const satisfies readonly { id: keyof CryptoResponse; name: string }[];

const API_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd';

const detallePrecioSchema = z.object({
  usd: z.number().finite(),
  usd_market_cap: z.number().finite(),
  usd_24h_change: z.number().finite(),
  last_updated_at: z.number().finite(),
});

export function esCryptoId(valor: string | undefined): valor is CryptoId {
  return MONEDAS.some((moneda) => moneda.id === valor);
}

export function obtenerMoneda(id: string | undefined) {
  return MONEDAS.find((moneda) => moneda.id === id) ?? null;
}

async function solicitarJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }

  return response.json() as Promise<unknown>;
}

export async function fetchCryptos(signal?: AbortSignal): Promise<CryptoItem[]> {
  const data = await solicitarJson(API_URL, signal);
  const parsed = cryptoResponseSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error('La respuesta no tiene el formato esperado.');
  }

  const precios: CryptoResponse = parsed.data;

  return MONEDAS.map((moneda) => ({
    id: moneda.id,
    name: moneda.name,
    price: precios[moneda.id].usd,
  }));
}

export async function fetchCryptoDetail(id: CryptoId, signal?: AbortSignal): Promise<CryptoDetail> {
  const moneda = obtenerMoneda(id);

  if (!moneda) {
    throw new Error('La criptomoneda no está admitida.');
  }

  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd&include_market_cap=true&include_24hr_change=true&include_last_updated_at=true`;
  const data = await solicitarJson(url, signal);
  const parsed = z.object({ [id]: detallePrecioSchema }).safeParse(data);

  if (!parsed.success) {
    throw new Error('La respuesta no tiene el formato esperado.');
  }

  const precio = parsed.data[id];

  return {
    id,
    name: moneda.name,
    price: precio.usd,
    marketCap: precio.usd_market_cap,
    change24h: precio.usd_24h_change,
    updatedAt: precio.last_updated_at,
  };
}
