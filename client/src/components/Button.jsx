import { Link } from 'react-router-dom'

// Shared button styles: pick a variant + size and the component picks the right element.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ev-green disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  primary: 'bg-ev-green text-white shadow-soft hover:bg-ev-dark hover:shadow-lift',
  dark: 'bg-ev-dark text-white shadow-soft hover:bg-ev-forest',
  light: 'bg-ev-light text-ev-dark shadow-glow hover:bg-white',
  outline:
    'border border-ev-dark/15 bg-white/70 text-ev-dark hover:border-ev-dark/30 hover:bg-white',
  'outline-light':
    'border border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10',
  ghost: 'text-ev-dark hover:bg-ev-dark/5',
  'ghost-light': 'text-white/90 hover:bg-white/10 hover:text-white',
}

const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm sm:text-[0.95rem]',
  lg: 'px-7 py-3.5 text-base',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  leftIcon,
  rightIcon,
  children,
  type = 'button',
  ...rest
}) {
  const classes = `${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`

  const content = (
    <>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  )
}
