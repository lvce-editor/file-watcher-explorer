import type { ProcessInfo } from '../ProcessInfo/ProcessInfo.ts'

export const getDescendantProcesses = (
  processes: readonly ProcessInfo[],
  rootPid: number,
): readonly ProcessInfo[] => {
  const children = Map.groupBy(processes, (processInfo) => processInfo.ppid)
  const root = processes.find((processInfo) => processInfo.pid === rootPid)
  if (!root) {
    return []
  }
  const result: ProcessInfo[] = []
  const queue = [root]
  for (let index = 0; index < queue.length; index++) {
    const processInfo = queue[index]
    result.push(processInfo)
    queue.push(...(children.get(processInfo.pid) || []))
  }
  return result
}
