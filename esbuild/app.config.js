import { copy } from 'esbuild-plugin-copy'
import { typecheckPlugin } from '@jgoz/esbuild-plugin-typecheck'
import { globSync } from 'node:fs'
import { buildNotificationPlugin } from './utils.js'
import pkg from '../package.json' with { type: 'json' }

/**
 * Build typescript application into ESM
 */
const getAppConfig = buildConfig => ({
  entryPoints: globSync(buildConfig.app.entryPoints),
  outdir: buildConfig.app.outDir,
  bundle: true,
  sourcemap: true,
  platform: 'node',
  format: 'esm',
  // Provide CommonJS globals (used by app code and some bundled dependencies) in the ESM output
  banner: {
    js: [
      "import { createRequire as __createRequire } from 'node:module'",
      'const require = __createRequire(import.meta.url)',
      'const __filename = import.meta.filename',
      'const __dirname = import.meta.dirname',
    ].join(';'),
  },
  // http-errors is bundled: Node's ESM loader cannot detect its CommonJS named exports (e.g. `import { NotFound }`)
  external: [...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.peerDependencies || {})].filter(
    dep => dep !== 'http-errors',
  ),
  loader: {
    '.njk': 'empty',
  },
  plugins: [
    typecheckPlugin({
      watch: buildConfig.isWatchMode,
    }),
    copy({
      resolveFrom: 'cwd',
      assets: buildConfig.app.copy,
    }),
    buildNotificationPlugin('App', buildConfig.isWatchMode),
  ],
})

export { getAppConfig }
