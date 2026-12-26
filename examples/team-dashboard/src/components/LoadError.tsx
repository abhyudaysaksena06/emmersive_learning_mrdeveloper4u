export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="notice">
      <p>Could not load the tasks. Check your connection.</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  )
}
