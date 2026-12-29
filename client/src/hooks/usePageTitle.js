import { useEffect } from 'react'

const DEFAULT_TITLE = 'EV Rescue — Charge Anywhere, Get Help Everywhere.'

// Sets the browser tab title for each page, e.g. "Pricing | EV Rescue".
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | EV Rescue` : DEFAULT_TITLE
  }, [title])
}
