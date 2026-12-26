import { useEffect, useState } from 'react'

// How many missed questions are ready to review. Counting them takes every question on the
// site, so that is only downloaded once one may be ready.
export function useDueCount(progress) {
  const [review, setReview] = useState(null)
  // worked out on every render, because questions also become due as time passes
  const maybe = Object.values(progress.review).some(r => r.due !== null && r.due <= Date.now())
  useEffect(() => {
    if (maybe && !review) import('./review.js').then(setReview).catch(() => { /* no count this time */ })
  }, [maybe, review])
  return maybe && review ? review.reviewQueue(progress).due.length : 0
}
