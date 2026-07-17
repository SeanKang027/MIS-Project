import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { host: true },  // 監聽 0.0.0.0，讓同 Wi-Fi 的裝置可連
})
