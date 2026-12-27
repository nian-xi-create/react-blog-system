import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function getPackageName(moduleId) {
  const normalized = moduleId.replace(/\\/g, '/')
  const idx = normalized.indexOf('/node_modules/')
  if (idx === -1) return null
  const rest = normalized.slice(idx + '/node_modules/'.length)
  const parts = rest.split('/')
  // 跳过 pnpm 路径中的版本目录（如有）
  if (parts[0].startsWith('@')) {
    return parts[1] ? `${parts[0]}/${parts[1]}` : null
  }
  return parts[0]
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 20000,
          groups: [
            {
              name(moduleId) {
                const pkg = getPackageName(moduleId)
                if (!pkg) return null
                // react 全家桶放一起，避免调度器跨包循环引用
                if (['react', 'react-dom', 'scheduler', 'react-is'].includes(pkg)) {
                  return 'react-core'
                }
                return 'pkg-' + pkg.replace(/[@/]/g, '_')
              },
            },
          ],
        },
      },
    },
  },
})
