// Small pill label used for eyebrows, tags and notices.
const VARIANTS = {
  mint: 'bg-ev-mint text-ev-dark',
  dark: 'bg-ev-dark text-ev-light',
  light: 'border border-white/15 bg-white/10 text-ev-light backdrop-blur',
  outline: 'border border-ev-dark/10 bg-white text-ev-dark',
  amber: 'border border-amber-200 bg-amber-50 text-amber-800',
}

export default function Badge({ children, variant = 'mint', dot = false, icon, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        VARIANTS[variant] || VARIANTS.mint
      } ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />}
      {icon}
      {children}
    </span>
  )
}
