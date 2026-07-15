import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Modern target — drop IE, keep 95%+ browser coverage
    target: 'es2020',
    // Raise the warning limit; large libs like recharts + framer-motion are expected
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        // Manual chunk splitting keeps vendor code cached between deploys
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('recharts')) {
              return 'vendor-recharts';
            }
            if (id.includes('@dnd-kit')) {
              return 'vendor-dnd';
            }
            if (id.includes('zustand')) {
              return 'vendor-state';
            }
            if (id.includes('react-hook-form') || id.includes('@hookform/resolvers') || id.includes('zod')) {
              return 'vendor-forms';
            }
            if (id.includes('@google/generative-ai') || id.includes('@react-oauth/google')) {
              return 'vendor-google';
            }
            return 'vendor-libs';
          }
        },
        // Consistent hashed filenames for long-term cache busting
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    // Inline assets < 4kb into the bundle
    assetsInlineLimit: 4096,
    // No source maps in production build (reduces bundle exposure)
    sourcemap: false,
    // Minify with esbuild (Vite default, fastest)
    minify: 'esbuild',
  },
})

