import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vite.config.ts';

// Hay pruebas que recorren todo el currículo: en una computadora lenta pasan de los 5 segundos de costumbre
export default mergeConfig(base, defineConfig({ test: { testTimeout: 60_000 } }));
