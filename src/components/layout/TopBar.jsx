import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, ChevronRight, ArrowLeft, ExternalLink } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'
import { useProtectionTheme } from '../../hooks/useProtectionTheme'
import { PulsingDot } from '../shared/PulsingDot'
import { HelpDrawer } from './HelpDrawer'
import { HeaderWidgets, useHeaderFit } from '../shared/HeaderWidgets'
import { FIT_LINKS } from '../shared/headerFit'
import { Tip } from '../shared/Tip'
import { tokens } from '../../views/api-intercept-2027/tokens'
import airsLogo from '../../../prisma-AIRS_RGB_logo_Lockup_Negative.png'

const VIEW_LABELS = {
  apiIntercept:    { label: 'AIRS Runtime & AI-GW',         sublabel: 'API-layer scanning vs in-gateway guardrail · four targets', text: 'text-red-400',    color: '#EF4444' },
  modelScanning:   { label: 'AI Supply Chain',              sublabel: 'Model & skill security',                     text: 'text-blue-400',   color: '#3B82F6' },
  redTeaming:      { label: 'Red Teaming',                  sublabel: 'Automated adversarial campaign runner',      text: 'text-orange-400', color: '#F97316' },
  claudeHooks:     { label: 'AI Code Assistant Protection', sublabel: 'Claude Code hooks integration guide',        text: 'text-purple-400', color: '#8B5CF6' },
  observability:   { label: 'LLM Telemetry',                sublabel: 'Prompt history, metrics & pipeline traces',  text: 'text-teal-400',   color: '#10B981' },
  developerCorner: { label: 'Developer Corner',             sublabel: 'Integration hub & live API calls',           text: 'text-indigo-400', color: '#06B6D4' },
  mcpSecurity:     { label: 'MCP Security',                 sublabel: 'Live MCP tool protection with Prisma AIRS',  text: 'text-cyan-400',   color: '#06B6D4' },
  ragSecurity:     { label: 'RAG Security',                 sublabel: 'Retrieval-Augmented Generation pipeline protection', text: 'text-amber-400', color: '#F59E0B' },
  llmGateway:      { label: 'AI/LLM Gateway',               sublabel: 'Portkey gateway + Prisma AIRS guardrail',           text: 'text-pink-400',   color: '#EC4899' },
  ministryHealth:  { label: 'Ministry of Health',           sublabel: 'בריאות.AI — bilingual HE/EN health assistant demo', text: 'text-sky-400',    color: '#0EA5E9' },
  vsLitellm:       { label: 'AI-GW vs LiteLLM',             sublabel: 'Customer overview, full brief behind it',    text: 'text-amber-400',  color: '#B7862F' },
  enterpriseAccess: { label: 'Enterprise AI Access',         sublabel: 'Entra ID sign-in → RS256 JWT → identity-routed AI Gateway', text: 'text-violet-400', color: '#8B5CF6' },
}

/** One utility icon inside the segmented control on the right. */
function IconButton({ isLight, onClick, title, children }) {
  const hover = isLight ? 'rgba(0,48,135,0.08)' : 'rgba(255,255,255,0.08)'
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-full transition-colors"
      style={{ color: isLight ? '#64748b' : '#94a3b8', background: 'transparent' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = hover; e.currentTarget.style.color = isLight ? '#1e293b' : '#e2e8f0' }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = isLight ? '#64748b' : '#94a3b8' }}
    >
      {children}
    </button>
  )
}

export function TopBar() {
  const { state, dispatch } = useAppContext()
  const askT = tokens(state.isDark === false)
  const theme = useProtectionTheme()
  const [helpOpen, setHelpOpen] = useState(false)
  const view = VIEW_LABELS[state.activeView] ?? VIEW_LABELS.apiIntercept
  const isLight = !state.isDark
  // The sub-label goes first when the row is short, then the brand, then the widgets' words.
  const [rowRef, fit] = useHeaderFit([state.activeView, state.scmUrl ? 1 : 0])

  /* The SCM link is navigation to a product, so it keeps PAN brand blue
     instead of the protection theme. scmUrl survives an AIRS toggle, and a
     red "SCM Console" sitting next to a red VULNERABLE pill reads as an
     error rather than as the evidence link it is. */
  const scm = isLight
    ? { bg: 'rgba(0,48,135,0.055)', border: 'rgba(0,48,135,0.18)', hover: 'rgba(0,48,135,0.10)', icon: 'rgba(0,48,135,0.10)', color: '#003087' }
    : { bg: 'rgba(56,189,248,0.10)', border: 'rgba(56,189,248,0.30)', hover: 'rgba(56,189,248,0.18)', icon: 'rgba(56,189,248,0.16)', color: '#7dd3fc' }

  const groupBg     = isLight ? 'rgba(0,48,135,0.04)' : 'rgba(255,255,255,0.04)'
  const groupBorder = isLight ? 'rgba(0,48,135,0.09)' : 'rgba(255,255,255,0.07)'

  return (
    // data-ui-chrome: under the New design the theme layer paints this as the
    // portal's panel surface (its !important beats the inline classic colour).
    <header ref={rowRef} data-ui-chrome="topbar" className="flex items-center h-16 px-6 border-b border-white/10 flex-shrink-0" style={{ background: '#13161f' }}>
      {/* Home + Breadcrumb */}
      <div className="flex items-center flex-shrink-0">
        <div data-fit className="flex items-center gap-3 flex-shrink-0" style={{ width: 'max-content' }}>
        <button
          onClick={() => dispatch({ type: 'SET_VIEW', payload: 'home' })}
          className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-400 hover:text-slate-200 transition-colors flex-shrink-0"
        >
          <ArrowLeft size={13} /> Home
        </button>
        <div className="w-px h-4 bg-white/10 flex-shrink-0" />
        <ChevronRight size={12} className="text-slate-700" />
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activeView}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-2 px-3 py-1 rounded-lg"
            style={view.color ? { background: `${view.color}18`, border: `1px solid ${view.color}30` } : {}}
          >
            <span className={`text-sm font-semibold ${view.text || theme.primaryText} transition-colors duration-500`}>
              {view.label}
            </span>
            {fit === 0 && (
              <>
                <span className="hidden md:block text-xs text-slate-500">·</span>
                <span className="hidden md:block text-xs text-slate-500">{view.sublabel}</span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        </div>
      </div>

      {/* Center: logo + author, centred in the space between the two sides */}
      <div className="flex-1 min-w-0 flex justify-center">
      {fit < 2 && (
      <div data-fit data-fit-pad="48" className="flex flex-col items-center gap-1 mx-6">
        <div className={state.isDark ? '' : 'bg-slate-600 px-3 py-1 rounded-lg'}>
          <img src={airsLogo} alt="Prisma AIRS" className="h-5 opacity-90" />
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 whitespace-nowrap">
          <span className="text-[10px] font-bold text-slate-300">Sergei (SUDO) Udovenko</span>
          <span className="text-slate-600 text-[9px]">·</span>
          <span className="text-[9px] text-slate-500">Systems Engineer · Palo Alto Networks</span>
        </div>
      </div>
      )}
      </div>

      {/* Right cluster: verdict · SCM deep link · the portal's widgets. Both
          sides keep their natural width (they must, to be measured — see
          useHeaderFit); the logo block centres in what is left between them. */}
      <div className="flex items-center justify-end flex-shrink-0">
        <div data-fit className="flex items-center gap-2.5 flex-shrink-0">

        {/* Status pill. The AI/LLM Gateway pillar ignores the global AIRS toggle
            (its guardrail is chosen per-request in the Live Demo), so showing
            "VULNERABLE" there is misleading — show a neutral pillar badge instead. */}
        {state.activeView === 'llmGateway' ? (
          <div className="flex items-center gap-2 h-8 px-3.5 rounded-full border"
               style={{ background: 'rgba(236,72,153,0.12)', borderColor: 'rgba(236,72,153,0.4)' }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#ec4899' }} />
            <span className="text-[10px] font-bold tracking-widest" style={{ color: '#ec4899' }}>
              GUARDRAIL PER REQUEST
            </span>
          </div>
        ) : state.activeView === 'ministryHealth' ? (
          /* Same reason as the gateway pillar: MOH owns its own AIRS switch per
             tab, so a global "VULNERABLE" pill next to an "AIRS פעיל" panel just
             contradicts itself on the projector. */
          <div className="flex items-center gap-2 h-8 px-3.5 rounded-full border"
               style={{ background: 'rgba(14,165,233,0.12)', borderColor: 'rgba(14,165,233,0.4)' }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#0ea5e9' }} />
            <span className="text-[10px] font-bold tracking-widest" style={{ color: '#0ea5e9' }}>
              AIRS PER SCENARIO
            </span>
          </div>
        ) : state.activeView === 'modelScanning' ? (
          /* Model scanning has no runtime toggle — every artifact is scanned,
             that is the product. A SECURED/VULNERABLE switch here changed
             nothing on the page and invited a click that did nothing. */
          <div className="flex items-center gap-2 h-8 px-3.5 rounded-full border"
               style={{ background: 'rgba(59,130,246,0.12)', borderColor: 'rgba(59,130,246,0.4)' }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#3b82f6' }} />
            <span className="text-[10px] font-bold tracking-widest" style={{ color: '#3b82f6' }}>
              SCAN BEFORE LOAD
            </span>
          </div>
        ) : state.activeView === 'enterpriseAccess' ? (
          /* Enterprise AI Access routes on identity: the gateway decides the
             model from the signed token whatever the portal's AIRS switch
             says, so a SECURED/VULNERABLE control here would change nothing. */
          <div className="flex items-center gap-2 h-8 px-3.5 rounded-full border"
               style={{ background: 'rgba(139,92,246,0.12)', borderColor: 'rgba(139,92,246,0.4)' }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#8b5cf6' }} />
            <span className="text-[10px] font-bold tracking-widest" style={{ color: '#8b5cf6' }}>
              ROUTED BY IDENTITY
            </span>
          </div>
        ) : (
          /* The pill is also the control: it already names the state, so
             reading it and changing it should not be two different places.
             Classic's sidebar keeps its own toggle (same action); the New
             sidebar has none — this pill, or the pillar header, owns it. */
          <AnimatePresence mode="wait">
            <motion.button
              key={theme.isProtected ? 'secured' : 'vulnerable'}
              onClick={() => dispatch({ type: 'TOGGLE_PROTECTION' })}
              title={theme.isProtected
                ? 'AIRS protection is ON — click to disable'
                : 'AIRS protection is OFF — click to enable'}
              aria-pressed={theme.isProtected}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className={`flex items-center gap-2 h-8 pl-3.5 pr-1.5 rounded-full border transition-all duration-500
                ${theme.primaryBg2} ${theme.primaryBorder2} ${theme.primaryHoverBg2} ${theme.primaryText}`}
            >
              <PulsingDot size="xs" />
              <span className="text-[10px] font-bold tracking-widest whitespace-nowrap transition-colors duration-500">
                {theme.statusLabel}
              </span>
              {/* switch track — makes the pill legible as a control without a
                  hover, which a projector audience never sees */}
              <span className="relative flex-shrink-0 rounded-full"
                    style={{
                      width: 26, height: 14,
                      background: isLight ? 'rgba(0,48,135,0.10)' : 'rgba(255,255,255,0.14)',
                      border: `1px solid ${theme.glowColor}`,
                    }}>
                <span className="absolute rounded-full transition-all duration-300"
                      style={{
                        width: 8, height: 8, top: 2,
                        left: theme.isProtected ? 13 : 3,
                        background: 'currentColor',
                      }} />
              </span>
            </motion.button>
          </AnimatePresence>
        )}

        {/* SCM Console — same deep link the sidebar carries, but the sidebar
            only reveals it on hover, so the evidence trail is one click away
            from anywhere once a protected scan has run. */}
        <AnimatePresence>
          {state.scmUrl && (
            <Tip key="scm" title="SCM Console" text="Open this scan in Strata Cloud Manager">
            <motion.a
              href={state.scmUrl}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: -6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              aria-label="Open this scan in Strata Cloud Manager"
              className={`flex items-center gap-2 h-8 rounded-full border transition-colors ${fit >= FIT_LINKS ? 'w-8 justify-center' : 'pl-1.5 pr-3.5'}`}
              style={{ background: scm.bg, borderColor: scm.border, color: scm.color }}
              onMouseEnter={(e) => { e.currentTarget.style.background = scm.hover }}
              onMouseLeave={(e) => { e.currentTarget.style.background = scm.bg }}
            >
              <span className="grid place-items-center w-5 h-5 rounded-full flex-shrink-0" style={{ background: scm.icon }}>
                <ExternalLink size={10} />
              </span>
              {/* First to give way when the bar is tight, before the widgets. */}
              {fit < FIT_LINKS && (
                <>
                  <span className="hidden lg:flex flex-col items-start leading-none">
                    <span className="text-[10px] font-bold tracking-wide">SCM Console</span>
                    <span className="text-[8px] font-medium opacity-65 mt-[3px]">Strata Cloud Manager</span>
                  </span>
                  <span className="lg:hidden text-[10px] font-bold tracking-wide">SCM</span>
                </>
              )}
            </motion.a>
            </Tip>
          )}
        </AnimatePresence>

        {/* The portal's widgets — the same five as on every page */}
        <HeaderWidgets t={askT} fit={fit} />

        <div className="flex items-center p-1 rounded-full"
             style={{ background: groupBg, border: `1px solid ${groupBorder}` }}>
          <IconButton isLight={isLight} onClick={() => setHelpOpen(true)} title="Demo guide">
            <HelpCircle size={14} />
          </IconButton>
        </div>
        </div>
      </div>
      <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </header>
  )
}
