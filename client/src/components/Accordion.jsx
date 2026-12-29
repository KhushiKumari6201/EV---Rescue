import { useId, useState } from 'react'
import Icon from './Icon.jsx'

// FAQ-style accordion. By default only one panel is open at a time.
// Set allowMultiple to let several panels stay open together.
export default function Accordion({ items, defaultOpen = 0, allowMultiple = false, className = '' }) {
  const baseId = useId()
  const [openItems, setOpenItems] = useState(() =>
    defaultOpen === null || defaultOpen === undefined ? [] : [defaultOpen],
  )

  function toggle(index) {
    setOpenItems((previous) => {
      if (previous.includes(index)) return previous.filter((item) => item !== index)
      return allowMultiple ? [...previous, index] : [index]
    })
  }

  return (
    <div
      className={`divide-y divide-ev-dark/10 overflow-hidden rounded-3xl border border-ev-dark/10 bg-white shadow-soft ${className}`}
    >
      {items.map((item, index) => {
        const isOpen = openItems.includes(index)
        const buttonId = `${baseId}-button-${index}`
        const panelId = `${baseId}-panel-${index}`

        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-ev-mint/40 sm:px-7"
              >
                <span className="font-display text-base font-semibold text-ev-dark sm:text-lg">
                  {item.question}
                </span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                    isOpen ? 'rotate-180 bg-ev-dark text-ev-light' : 'bg-ev-mint text-ev-dark'
                  }`}
                >
                  <Icon name="chevronDown" className="h-4 w-4" />
                </span>
              </button>
            </h3>

            {/* 0fr -> 1fr grid trick animates height without measuring pixels */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-6 text-sm leading-relaxed text-ev-muted sm:px-7 sm:text-[0.95rem]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
