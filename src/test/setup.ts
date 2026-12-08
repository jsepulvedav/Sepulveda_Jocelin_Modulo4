import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { useFavoritosStore } from '../stores/favoritosStore';

afterEach(() => {
  cleanup();
  localStorage.clear();
  useFavoritosStore.setState({ favoritos: [] });
});
