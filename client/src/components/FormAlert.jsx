import Icon from './Icon.jsx'

// Red alert box for form-level errors (wrong password, server unreachable...).
// Renders nothing when there is no message.
export default function FormAlert({ children }) {
  if (!children) return null

  return (
    <div
      role="alert"
      className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-800"
    >
      <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  )
}
