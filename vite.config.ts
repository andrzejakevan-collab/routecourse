import { defineConfig } from 'vite'

// For project pages: https://<user>.github.io/routecourse/
// For a custom domain or user site, set base: '/'
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/routecourse/' : '/',
})
