export function esAborto(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
