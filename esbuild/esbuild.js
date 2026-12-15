import { ESBuildManager, ServerManager } from './utils.js'

function main() {
  const args = process.argv
  const isWatchMode = args.includes('--watch')

  const serverManager = new ServerManager()
  const esbuildManager = new ESBuildManager({
    onBuildComplete: () => serverManager.restart(),
  })

  esbuildManager.start(isWatchMode)
}

main()
