import path from 'node:path'
import { copy } from 'esbuild-plugin-copy'
import { sassPlugin } from 'esbuild-sass-plugin'
import { clean } from 'esbuild-plugin-clean'
import manifestPlugin from 'esbuild-plugin-manifest'
import { globSync } from 'node:fs'
import { buildNotificationPlugin } from './utils.js'

/**
 * Build scss and javascript assets
 */
const getAssetsConfig = buildConfig => ({
  entryPoints: buildConfig.assets.entryPoints,
  outdir: buildConfig.assets.outDir,
  entryNames: '[ext]/[name].[hash]',
  minify: buildConfig.isProduction,
  sourcemap: !buildConfig.isProduction,
  platform: 'browser',
  target: 'es2018',
  external: ['/assets/*'],
  bundle: true,
  plugins: [
    clean({
      patterns: globSync(buildConfig.assets.clear),
    }),
    manifestPlugin({
      append: true,
      generate: entries =>
        Object.fromEntries(Object.entries(entries).map(paths => paths.map(p => p.replace(/^dist\//, '/')))),
    }),
    sassPlugin({
      quietDeps: true,
      silenceDeprecations: ['import'],
      loadPaths: [process.cwd(), path.join(process.cwd(), 'node_modules')],
    }),
    copy({
      resolveFrom: 'cwd',
      assets: buildConfig.assets.copy,
    }),
    buildNotificationPlugin('Assets', buildConfig.isWatchMode),
  ],
})

export { getAssetsConfig }
