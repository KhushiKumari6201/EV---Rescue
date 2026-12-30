import Icon from '../Icon.jsx'

// Star rating picker: five toggle buttons (1-5). Reading `value` (0 = none
// chosen yet) lets the same component show a saved rating with disabled.
export default function RatingInput({ value = 0, onChange, disabled = false, label = 'Your rating' }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-ev-dark" id={`${label.replace(/\s+/g, '-').toLowerCase()}-label`}>
        {label}
      </span>
      <div className="flex items-center gap-1" role="group" aria-labelledby={`${label.replace(/\s+/g, '-').toLowerCase()}-label`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-label={star === 1 ? '1 star' : `${star} stars`}
            aria-pressed={value === star}
            onClick={() => onChange?.(star)}
            className="rounded-full p-1 transition hover:bg-ev-grey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ev-green disabled:cursor-default disabled:hover:bg-transparent"
          >
            <Icon
              name="star"
              className={`h-7 w-7 ${star <= value ? 'text-amber-500' : 'text-ev-dark/20'}`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm font-semibold text-ev-muted" aria-live="polite">
          {value > 0 ? `${value}/5` : ''}
        </span>
      </div>
    </div>
  )
}
