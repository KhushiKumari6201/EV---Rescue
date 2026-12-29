import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'

// Accessible dialog: closes on Escape / backdrop click, locks page scroll,
// moves focus inside while open and restores it when closed.
const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  className = '',
}) {
  const panelRef = useRef(null)
  const titleId = useId()
  // Keep the latest onClose without re-running the open/close effect on every render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return

    const previouslyFocused = document.activeElement
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCloseRef.current?.()
        return
      }

      // Simple focus trap: keep Tab / Shift+Tab inside the dialog.
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = [...panelRef.current.querySelectorAll(FOCUSABLE)]
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = originalOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      {/* Dimmed backdrop (click to close) */}
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={() => onCloseRef.current?.()}
        className="absolute inset-0 cursor-default bg-ev-dark/60 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : 'Dialog'}
        tabIndex={-1}
        className={`relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift outline-none sm:rounded-3xl sm:p-8 ${SIZES[size] || SIZES.md} ${className}`}
      >
        <button
          type="button"
          onClick={() => onCloseRef.current?.()}
          aria-label="Close dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-ev-grey text-ev-dark transition hover:bg-ev-mint sm:right-6 sm:top-6"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>

        {(title || description) && (
          <div className="pr-12">
            {title && (
              <h2 id={titleId} className="text-xl font-bold text-ev-dark sm:text-2xl">
                {title}
              </h2>
            )}
            {description && <p className="mt-2 text-sm leading-relaxed text-ev-muted">{description}</p>}
          </div>
        )}

        <div className={title || description ? 'mt-5' : ''}>{children}</div>

        {footer && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
