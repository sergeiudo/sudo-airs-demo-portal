import React, { createContext, useContext, useReducer, useEffect } from 'react'

const AppContext = createContext(null)

// The Classic design was retired on 2026-10-08: the portal has one design.
// Clear the switch's old preferences so nothing reads them again.
try { localStorage.removeItem('sudo-airs.ui'); localStorage.removeItem('sudo-airs.home.version') } catch { /* private mode */ }

/**
 * /?view=<pillarId> opens that pillar instead of the home. The portal has no
 * router, so this is how a redirect lands inside a pillar — Entra's sign-in
 * callback returns to /?view=enterpriseAccess. The parameter is removed from
 * the address bar once read, so a refresh does not keep re-entering.
 */
function initialView() {
  try {
    const url = new URL(window.location.href)
    const v = url.searchParams.get('view')
    if (!v || !/^[A-Za-z]{3,40}$/.test(v)) return 'home'
    url.searchParams.delete('view')
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
    return v
  } catch {
    return 'home'
  }
}

// The header's Streaming switch. Persisted, because a presenter sets it once
// for a demo beat and expects it to survive a reload.
const STREAMING_KEY = 'sudo-airs.streaming'
function initialStreaming() {
  try { return localStorage.getItem(STREAMING_KEY) === 'on' } catch { return false }
}

const initialState = {
  isProtected: false,
  // Default OFF: the gateway buffers the answer, so the AIRS output scan can
  // still block it. ON streams tokens, and the output scan can only report.
  streaming: initialStreaming(),
  // The chat backend the active view would stream to (set by the runtime
  // console). The header pill reads it to say whether the switch applies.
  streamTarget: null,
  activeView: initialView(),
  scmUrl: null,
  isDark: false,
  selectedTraceId: null,
}

function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_PROTECTION':
      return { ...state, isProtected: !state.isProtected }
    // Explicit setter, not a conditional TOGGLE from a caller — two dispatches
    // in the same render (e.g. a backend switch during mount) would cancel out.
    case 'SET_PROTECTION':
      return { ...state, isProtected: !!action.payload }
    case 'SET_VIEW':
      return { ...state, activeView: action.payload }
    case 'SET_SCM_URL':
      return { ...state, scmUrl: action.payload }
    case 'TOGGLE_THEME':
      return { ...state, isDark: !state.isDark }
    case 'TOGGLE_STREAMING':
      return { ...state, streaming: !state.streaming }
    case 'SET_STREAMING':
      return { ...state, streaming: !!action.payload }
    case 'SET_STREAM_TARGET':
      return { ...state, streamTarget: action.payload ?? null }
    case 'SET_SELECTED_TRACE':
      return { ...state, selectedTraceId: action.payload }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  useEffect(() => {
    try { localStorage.setItem(STREAMING_KEY, state.streaming ? 'on' : 'off') } catch { /* private mode */ }
  }, [state.streaming])

  // Fire-and-forget activity log on every view change (except home)
  useEffect(() => {
    if (state.activeView === 'home') return
    fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        view: state.activeView,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen_res: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language,
      }),
    }).catch(() => {})
  }, [state.activeView])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within AppProvider')
  return ctx
}
