import { createContext } from 'react'

// Kept in its own file so the provider component file only exports components
// (keeps React Fast Refresh happy and the linter clean).
export const AuthContext = createContext(null)
