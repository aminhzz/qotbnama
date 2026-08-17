import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// preview.html فقط هارنس بازبینی بصری است و در خروجی انتشار وارد
// نمی‌شود. با `BUILD_PREVIEW=1 npm run build` هم ساخته می‌شود.
export default defineConfig(({ mode }) => {
  const withPreview = loadEnv(mode, process.cwd(), 'BUILD_').BUILD_PREVIEW === '1'
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        input: withPreview ? ['index.html', 'preview.html'] : 'index.html',
      },
    },
  }
})
