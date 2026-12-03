import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { ESHOP_API_TARGET } = loadEnv(mode, process.cwd(), 'ESHOP_');
  return {
    server: {
      proxy: {
        '^/api(?:/|$)': ESHOP_API_TARGET || 'http://127.0.0.1:3001',
      },
    },
  };
});
