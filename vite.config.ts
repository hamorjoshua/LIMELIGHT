import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'
export default defineConfig({
  base: './',
  plugins: [
    frame({
      name: 'Limelight',
      shortName: 'Limelight',
      cachePrefix: 'limelight',
      theme: '#341425',
      background: '#f7ead0',
      bar: '#341425',
    }),
  ],
})
