import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    base: './', // Use relative paths for built assets so Electron can load them from file://
    server: {
        port: 5173,
        strictPort: true,
    },
});
