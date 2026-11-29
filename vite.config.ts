import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// three and the R3F stack are pulled in through a dynamic import in Hero.tsx,
// so Vite splits them into their own chunk automatically. The title paints
// without waiting on the 3D bundle.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
