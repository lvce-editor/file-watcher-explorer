import { afterEach, expect, test } from '@jest/globals'
import * as FileWatcherExplorerStates from '../src/parts/FileWatcherExplorerStates/FileWatcherExplorerStates.ts'
import { render2 } from '../src/parts/Render2/Render2.ts'
import { createTestState } from './TestState.ts'

afterEach(() => {
  FileWatcherExplorerStates.clear()
})

test('render2 renders state changes made after the caller computed its diff', async () => {
  const state = createTestState()
  FileWatcherExplorerStates.set(state.uid, state, { ...state, total: 3 })

  const commands = await render2(state.uid, [])

  expect(commands).toHaveLength(1)
  expect(commands[0][0]).toBe('Viewlet.setPatches')
})
