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
      paper: '#f7ead0',
    }),
  ],
})
