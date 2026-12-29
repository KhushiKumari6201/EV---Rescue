import { useId } from 'react'
import Icon from './Icon.jsx'

// Shared form field: label, optional leading icon, error / hint text.
// Use as="textarea" or as="select" (with options) for other field types.
const FIELD_BASE =
  'w-full rounded-2xl border bg-white px-4 py-3 text-sm text-ev-ink shadow-sm shadow-ev-dark/5 transition placeholder:text-ev-muted/60 focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-ev-grey disabled:text-ev-muted'

export default function Input({
  label,
  name,
  id,
  type = 'text',
  as = 'input',
  options = [],
  placeholder,
  rows = 4,
  error,
  hint,
  icon,
  required = false,
  className = '',
  ...rest
}) {
  const autoId = useId()
  const fieldId = id || `${name || 'field'}-${autoId}`
  const errorId = `${fieldId}-error`
  const hintId = `${fieldId}-hint`
  const describedBy = error ? errorId : hint ? hintId : undefined

  const stateClasses = error
    ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
    : 'border-ev-dark/12 focus:border-ev-green focus:ring-ev-green/15'

  const sharedProps = {
    id: fieldId,
    name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    required,
    className: `${FIELD_BASE} ${stateClasses} ${icon && as === 'input' ? 'pl-11' : ''} ${className}`,
    ...rest,
  }

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-ev-dark">
          {label}
          {required && (
            <span className="ml-0.5 text-ev-green" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {icon && as === 'input' && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ev-muted">
            <Icon name={icon} className="h-[18px] w-[18px]" />
          </span>
        )}

        {as === 'textarea' && <textarea rows={rows} placeholder={placeholder} {...sharedProps} />}

        {as === 'select' && (
          <>
            <select {...sharedProps} className={`${sharedProps.className} cursor-pointer appearance-none pr-10`}>
              {options.map((option) => {
                const value = typeof option === 'string' ? option : option.value
                const text = typeof option === 'string' ? option : option.label
                return (
                  <option key={value} value={value}>
                    {text}
                  </option>
                )
              })}
            </select>
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ev-muted">
              <Icon name="chevronDown" className="h-4 w-4" />
            </span>
          </>
        )}

        {as === 'input' && <input type={type} placeholder={placeholder} {...sharedProps} />}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="mt-1.5 text-xs text-ev-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
