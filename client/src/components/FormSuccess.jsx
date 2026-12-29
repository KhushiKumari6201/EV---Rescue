import Icon from './Icon.jsx'

// Green confirmation box for saved forms.
// role="status" lets screen readers announce the message without stealing focus.
export default function FormSuccess({ children }) {
  if (!children) return null

  return (
    <div
      role="status"
      className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-900"
    >
      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.4} />
      <span>{children}</span>
    </div>
  )
}
