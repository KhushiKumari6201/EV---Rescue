// Friendly loading state shown while a saved session is checked.
export default function PageLoader({ label = 'Loading…' }) {
  return (
    <section className="bg-ev-grey py-20 sm:py-28">
      <div
        role="status"
        className="mx-auto flex max-w-md flex-col items-center gap-4 px-5 text-center"
      >
        <span
          className="h-9 w-9 animate-spin rounded-full border-[3px] border-ev-dark/15 border-t-ev-green"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-ev-muted">{label}</p>
      </div>
    </section>
  )
}
