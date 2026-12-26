export function PageTitle({ children }: { children: string }) {
  return (
    <>
      <title>{`${children} · Team dashboard`}</title>
      <h1 tabIndex={-1}>{children}</h1>
    </>
  )
}
