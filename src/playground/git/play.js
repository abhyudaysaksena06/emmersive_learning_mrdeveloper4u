// Runs a list of commands the way a learner would, for the tests. Angle brackets
// stand for something the learner reads off the screen: <hash of "Fix it">,
// <blob of page.html>, and <lost "Fix it"> for a commit no branch leads to.
import { blobOf, log } from './scenario.js'
import { closeEditor, runCommand } from '../gitEngine.js'

const fill = (r, line) => line
  .replace(/<hash of "([^"]+)">/g, (_, title) => log(r).concat(...Object.keys(r.branches).filter(b => r.branches[b]).map(b => log(r, b))).find(c => c.msg.split('\n')[0] === title)?.hash ?? `no-commit-${title}`)
  .replace(/<lost "([^"]+)">/g, (_, title) => Object.values(r.commits).find(c => c.msg.split('\n')[0] === title)?.hash ?? `no-commit-${title}`)
  .replace(/<blob of ([^>]+)>/g, (_, path) => blobOf(r, path))

export function play(repo, solution, edits = []) {
  const queue = [...edits], transcript = []
  let r = repo
  for (const line of solution.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    const result = runCommand(r, fill(r, line))
    r = result.repo
    transcript.push(`$ ${line}`, ...result.output, ...(result.ok ? [] : ['(failed)']))
    while (r.editor) {
      const edit = queue.shift()
      if (!edit) throw new Error(`An editor opened after "${line}", but there is no edit for it\n${transcript.join('\n')}`)
      const saved = closeEditor(r, edit(r.editor.text))
      r = saved.repo
      transcript.push('(editor)', ...saved.output)
    }
  }
  return { repo: r, transcript: transcript.join('\n'), left: queue.length }
}
