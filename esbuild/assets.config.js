import path from 'node:path'
import { copy } from 'esbuild-plugin-copy'
import { sassPlugin } from 'esbuild-sass-plugin'
import { NodePackageImporter } from 'sass'
import manifestPlugin from 'esbuild-plugin-manifest'
import { globSync, rmSync } from 'node:fs'
import { buildNotificationPlugin } from './utils.js'

/**
 * Remove previous build output before each (re)build
 */
const cleanPlugin = patterns => ({
  name: 'clean',
  setup(build) {
    build.onStart(() => {
      globSync(patterns).forEach(target => rmSync(target, { recursive: true, force: true }))
    })
  },
})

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
    cleanPlugin(buildConfig.assets.clear),
    manifestPlugin({
      append: true,
      generate: entries =>
        Object.fromEntries(Object.entries(entries).map(paths => paths.map(p => p.replace(/^dist\//, '/')))),
    }),
    sassPlugin({
      quietDeps: true,
      silenceDeprecations: ['import'],
      importers: [new NodePackageImporter()],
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
