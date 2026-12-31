import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // The API (npm start in the backend) runs on :8787; the browser talks to it through this proxy.
    proxy: { '/api': process.env.API_PROXY || 'http://localhost:8787' }
  }
});
