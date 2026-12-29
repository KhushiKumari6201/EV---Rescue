import { PRICING_PLANS } from '../utils/siteData.js'
import Button from './Button.jsx'
import Icon from './Icon.jsx'

// Two side-by-side plan cards (Mobile Charging + Roadside Assistance).
// Used on the Home page preview and on the full Pricing page.
export default function PricingCards({ className = '' }) {
  return (
    <div className={`grid gap-6 lg:grid-cols-2 ${className}`}>
      {PRICING_PLANS.map((plan) => {
        const isDark = plan.variant === 'dark'

        return (
          <article
            key={plan.id}
            className={`relative flex flex-col overflow-hidden rounded-[2rem] p-7 sm:p-8 ${
              isDark
                ? 'bg-ev-dark text-white shadow-lift'
                : 'border border-ev-dark/10 bg-white text-ev-ink shadow-soft'
            }`}
          >
            {isDark && <div className="absolute inset-0 bg-grid-soft opacity-60" aria-hidden="true" />}

            <div className="relative flex flex-1 flex-col">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                    isDark ? 'bg-ev-light text-ev-dark' : 'bg-ev-mint text-ev-dark'
                  }`}
                >
                  <Icon name={plan.icon} className="h-6 w-6" />
                </span>
                <div>
                  <h3
                    className={`font-display text-xl font-bold ${
                      isDark ? 'text-white' : 'text-ev-dark'
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className={`font-display text-2xl font-extrabold ${
                      isDark ? 'text-ev-light' : 'text-ev-dark'
                    }`}
                  >
                    {plan.startingAt}
                  </p>
                </div>
              </div>

              <p
                className={`mt-5 text-sm leading-relaxed ${
                  isDark ? 'text-white/70' : 'text-ev-muted'
                }`}
              >
                {plan.summary}
              </p>

              <span
                className={`mt-5 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  isDark ? 'bg-white/10 text-ev-light' : 'bg-ev-mint text-ev-dark'
                }`}
              >
                <Icon name="info" className="h-3.5 w-3.5" />
                {plan.badge}
              </span>

              <dl
                className={`mt-6 space-y-3 border-t pt-6 text-sm ${
                  isDark ? 'border-white/10' : 'border-ev-dark/10'
                }`}
              >
                {plan.rates.map((rate) => (
                  <div key={rate.label} className="flex items-baseline justify-between gap-4">
                    <dt className={isDark ? 'text-white/65' : 'text-ev-muted'}>{rate.label}</dt>
                    <dd
                      className={`text-right font-semibold ${
                        isDark ? 'text-white' : 'text-ev-dark'
                      }`}
                    >
                      {rate.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* mt-auto keeps the buttons aligned across both cards */}
              <div className="mt-auto">
                <p
                  className={`mt-6 text-xs leading-relaxed ${
                    isDark ? 'text-white/75' : 'text-ev-muted'
                  }`}
                >
                  {plan.footnote}
                </p>
                <Button
                  to="/signup"
                  variant={isDark ? 'light' : 'primary'}
                  className="mt-6 w-full"
                  rightIcon={<Icon name="arrowRight" className="h-4 w-4" />}
                >
                  {plan.ctaLabel}
                </Button>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
