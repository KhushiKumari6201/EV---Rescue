import Badge from './Badge.jsx'

// Consistent section heading: optional eyebrow badge, title and description.
// tone="dark" is for use on dark green backgrounds.
export default function SectionTitle({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  titleAs: Title = 'h2',
  className = '',
}) {
  const isCenter = align === 'center'
  const isDark = tone === 'dark'

  return (
    <div className={`${isCenter ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow && (
        <Badge variant={isDark ? 'light' : 'mint'} className="mb-4">
          {eyebrow}
        </Badge>
      )}
      <Title
        className={`text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.55rem] ${
          isDark ? 'text-white' : 'text-ev-dark'
        }`}
      >
        {title}
      </Title>
      {description && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            isDark ? 'text-white/70' : 'text-ev-muted'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  )
}
