import { fileURLToPath } from 'node:url'

const prettierConfig = {
  trailingComma: 'all',
  singleQuote: true,
  printWidth: 120,
  semi: false,
  arrowParens: 'avoid',
  // Absolute path, because ESLint passes this config to Prettier from a different working context
  plugins: [fileURLToPath(new URL('./prettier-plugins/preserve-lines.mjs', import.meta.url))],
}

export default prettierConfig
