import { Link } from 'react-router-dom'

// Base surface for service cards, pricing cards, info panels, etc.
const VARIANTS = {
  default: 'border border-ev-dark/10 bg-white shadow-soft',
  soft: 'border border-transparent bg-ev-mint',
  dark: 'border border-white/10 bg-ev-dark text-white',
  outline: 'border border-ev-dark/10 bg-white/60',
}

const PADDING = {
  none: '',
  sm: 'p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
}

export default function Card({
  as,
  to,
  href,
  variant = 'default',
  padding = 'md',
  hover = false,
  className = '',
  children,
  ...rest
}) {
  const classes = `rounded-3xl ${VARIANTS[variant] || VARIANTS.default} ${
    PADDING[padding] ?? PADDING.md
  } ${hover ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-lift' : ''} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    )
  }

  const Tag = as || 'div'
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  )
}
