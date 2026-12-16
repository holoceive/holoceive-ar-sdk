import {defineConfig} from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};

// `npm run dev`: http://localhost:5173 (a secure context on this computer). `npm run dev:phone` (mode "phone"):
// HTTPS with a self-signed certificate on every network address, so a phone on the same network can open the camera.
export default defineConfig(({mode}) => ({
  plugins: mode === 'phone' ? [basicSsl()] : [],
  server: {headers: isolation, host: mode === 'phone'},
  preview: {headers: isolation},
  optimizeDeps: {exclude: ['@holoceive/sdk']},
  worker: {format: 'es'},
  build: {rollupOptions: {output: {manualChunks: {three: ['three']}}}},
}));
