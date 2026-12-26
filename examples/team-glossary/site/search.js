export function search(terms, query) {
  const wanted = query.trim().toLowerCase()
  return terms.filter(({ term, meaning }) => `${term} ${meaning}`.toLowerCase().includes(wanted))
}
