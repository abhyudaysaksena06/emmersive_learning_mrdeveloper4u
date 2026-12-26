// In the quiz data the first answer is always the correct one, so shuffle for display.
export function shuffle(items) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Two answers, like "Real" and "Made up", keep the same order from question to question.
export const shuffleAnswers = (questions) => questions.map(q =>
  q.a.length === 2 ? [...q.a].sort().reverse() : shuffle(q.a))
