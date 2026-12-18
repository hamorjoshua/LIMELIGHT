import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'
export default defineConfig({
  base: './',
  plugins: [
    frame({
      name: 'Limelight',
      shortName: 'Limelight',
      cachePrefix: 'limelight',
      theme: '#411f34',
      background: '#f6ecd9',
      bar: '#411f34',
    }),
  ],
})
