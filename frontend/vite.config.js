import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  if (process.env.VERCEL && mode === 'production') {
    const { VITE_API_BASE_URL: apiBaseUrl } = loadEnv(mode, process.cwd(), 'VITE_')
    if (!apiBaseUrl) {
      throw new Error('VITE_API_BASE_URL must be configured in Vercel project settings.')
    }

    let apiUrl
    try {
      apiUrl = new URL(apiBaseUrl)
    } catch {
      throw new Error('VITE_API_BASE_URL must be an absolute HTTPS URL.')
    }

    const hostname = apiUrl.hostname.toLowerCase()
    if (
      apiUrl.protocol !== 'https:'
      || hostname === 'localhost'
      || hostname.endsWith('.localhost')
      || hostname === '127.0.0.1'
      || hostname.startsWith('127.')
      || hostname === '0.0.0.0'
      || hostname === '[::1]'
    ) {
      throw new Error('VITE_API_BASE_URL must use HTTPS and cannot point to localhost.')
    }
  }

  return {
    plugins: [react()],
  }
})
