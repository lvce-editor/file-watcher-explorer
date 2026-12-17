import { PlatformType } from '@lvce-editor/constants'
import type { FileWatcherExplorerSnapshot } from '../FileWatcherExplorerSnapshot/FileWatcherExplorerSnapshot.ts'
import type { FileWatcherExplorerState } from '../FileWatcherExplorerState/FileWatcherExplorerState.ts'
import * as FileWatcherExplorerRpc from '../FileWatcherExplorerRpc/FileWatcherExplorerRpc.ts'
import * as InitializeFileWatcherExplorer from '../InitializeFileWatcherExplorer/InitializeFileWatcherExplorer.ts'

const webMessage = 'File Watcher Explorer is not supported on web.'

export const refresh = async (state: FileWatcherExplorerState): Promise<FileWatcherExplorerState> => {
  if (state.platform === PlatformType.Web) {
    return {
      ...state,
      initial: false,
      message: webMessage,
      supported: false,
    }
  }
  try {
    await InitializeFileWatcherExplorer.initializeFileWatcherExplorer(state.platform)
    const rootPid =
      state.rootPid === -1
        ? ((await FileWatcherExplorerRpc.invoke('ProcessId.getMainProcessId', {
            includeElectronData: state.platform === PlatformType.Electron,
          })) as number)
        : state.rootPid
    const snapshot: FileWatcherExplorerSnapshot = (await FileWatcherExplorerRpc.invoke(
      'FileWatcherExplorer.getSnapshot',
      rootPid,
    )) as FileWatcherExplorerSnapshot
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- refresh is the only command that updates this viewlet's state, so there are no concurrent edits to overwrite
      ...state,
      errorMessage: '',
      initial: false,
      message: snapshot.message,
      processes: snapshot.processes,
      rootPid,
      supported: snapshot.supported,
      total: snapshot.total,
    }
  } catch (error) {
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- refresh is the only command that updates this viewlet's state, so there are no concurrent edits to overwrite
      ...state,
      errorMessage: error instanceof Error ? error.message : String(error),
      initial: false,
    }
  }
}
