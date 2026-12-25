import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // In dev, forward /api calls to the backend
      '/api': 'http://localhost:5000',
      // And forward websocket upgrade for Socket.IO
      '/socket.io': { target: 'http://localhost:5000', ws: true },
    },
  },
});
