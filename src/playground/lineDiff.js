// Marks which lines of the solution the learner doesn't have yet, in order.
// → [{ text, isNew }]
export function markNewLines(solution, own) {
  const a = solution.trimEnd().split('\n')
  const b = own.split('\n').map(l => l.trim())
  const same = a.map(l => l.trim())
  // longest common subsequence, from the end
  const best = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    best[i][j] = same[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  }
  const out = []
  let i = 0, j = 0
  while (i < a.length) {
    const isSame = same[i] === b[j]
    if (!isSame && j < b.length && best[i][j + 1] > best[i + 1][j]) { j++; continue }
    out.push({ text: a[i], isNew: !isSame && same[i] !== '' })
    if (isSame) j++
    i++
  }
  return out
}
