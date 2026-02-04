// NOTE: Vite configuration file for the React application
// EXPLANATION: Vite is chosen over Create React App for its faster build times
// and better developer experience with instant hot module replacement (HMR)

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true, // Automatically opens browser on dev server start
  },
});
