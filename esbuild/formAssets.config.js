import path from 'node:path'
import { sassPlugin } from 'esbuild-sass-plugin'
import { NodePackageImporter } from 'sass'
import manifestPlugin from 'esbuild-plugin-manifest'
import { buildNotificationPlugin } from './utils.js'

/**
 * Build form-specific scss and javascript assets
 *
 * Form assets are co-located with their form definitions:
 *   server/forms/{form-name}/form.js
 *   server/forms/{form-name}/form.scss
 *
 * Output structure preserves the form name:
 *   dist/assets/js/forms/{form-name}/form.[hash].js
 *   dist/assets/css/forms/{form-name}/form.[hash].css
 */
const getFormAssetsConfig = buildConfig => {
  // Skip if no form assets found
  if (buildConfig.formAssets.entryPoints.length === 0) {
    return null
  }

  return {
    entryPoints: buildConfig.formAssets.entryPoints,
    outdir: buildConfig.formAssets.outDir,
    outbase: buildConfig.formAssets.outbase,
    entryNames: '[ext]/forms/[dir]/[name].[hash]',
    minify: buildConfig.isProduction,
    sourcemap: !buildConfig.isProduction,
    platform: 'browser',
    target: 'es2018',
    external: ['/assets/*'],
    bundle: true,
    plugins: [
      sassPlugin({
        quietDeps: true,
        silenceDeprecations: ['import'],
        importers: [new NodePackageImporter()],
        loadPaths: [process.cwd(), path.join(process.cwd(), 'node_modules')],
      }),
      manifestPlugin({
        append: true,
        generate: entries =>
          Object.fromEntries(Object.entries(entries).map(paths => paths.map(p => p.replace(/^dist\//, '/')))),
      }),
      buildNotificationPlugin('Form Assets', buildConfig.isWatchMode),
    ],
  }
}

export { getFormAssetsConfig }
