import Icon from './Icon.jsx'

// Shared "what's included" block for a service: used inside the services modal
// on the Home page and in the detailed list on the Services page.
export default function ServiceDetails({ service }) {
  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-ev-ink/80 sm:text-[0.95rem]">{service.description}</p>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ev-muted">
          What&rsquo;s included
        </h3>
        <ul className="mt-3 space-y-2.5">
          {service.includes.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ev-ink/80">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ev-mint text-ev-dark">
                <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {service.note && (
        <p className="flex items-start gap-2.5 rounded-2xl bg-ev-grey px-4 py-3 text-xs leading-relaxed text-ev-muted">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-ev-green" />
          <span>
            <span className="font-semibold text-ev-dark">Good to know: </span>
            {service.note}
          </span>
        </p>
      )}
    </div>
  )
}
