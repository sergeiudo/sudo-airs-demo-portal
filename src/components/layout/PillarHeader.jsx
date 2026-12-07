import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ExternalLink, HelpCircle } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'
import { HeaderWidgets, useHeaderFit } from '../shared/HeaderWidgets'
import { FitCtx, FIT_LINKS } from '../shared/headerFit'
import { tokens } from '../../views/api-intercept-2027/tokens'
import { HelpDrawer } from './HelpDrawer'
import { Tip } from '../shared/Tip'
import { FONT, label as LBL } from '../../views/api-intercept-2027/tokens'
import { bandBg, bandDots, bandGlass } from '../../views/home-2027/band'
import { HOME_PILLARS } from '../../views/home-2027/homeData'
import airsLogo from '../../../prisma-AIRS_RGB_logo_Lockup_Negative.png'

/**
 * PillarHeader — the pillar's one header: the portal top bar merged into the
 * pillar band, in a single row.
 *
 *   left   Home, the pillar's icon, step · product area, title
 *   middle the Prisma AIRS lockup with the author credit under it (the old
 *          top bar's arrangement)
 *   right  the pillar's own controls (`actions`), then the portal's: the SCM
 *          deep link once a scan has run, the five header widgets
 *          (HeaderWidgets) and the demo guide
 *
 * `actions` is pillar-specific because the status control differs per pillar
 * (a global AIRS switch on the runtime console; per-request guardrails on the
 * gateway, per-scenario on MOH, none on model scanning). `warn` hatches the
 * band — used for "AIRS off", so the state reads from the back of the room.
 *
 * Built for every pillar; a view opts in by rendering it and asking
 * MainLayout to drop the TopBar (App.jsx, `unifiedHeader`).
 */

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function ChromeIcon({ label, tip, onClick, children }) {
  return (
    <Tip title={tip.title} text={tip.text}>
    <button type="button" onClick={onClick} aria-label={label}
            className={`grid place-items-center rounded-full transition-colors ${focus}`}
            style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.88)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.16)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}>
      {children}
    </button>
    </Tip>
  )
}

export function PillarHeader({ pillarId, warn = false, actions }) {
  const { state, dispatch } = useAppContext()
  const [helpOpen, setHelpOpen] = useState(false)
  const pillar = HOME_PILLARS.find((p) => p.id === pillarId)
  const t = tokens(state.isDark === false)
  // Measures the row: the brand goes first, then the widgets' words (HeaderWidgets).
  const [rowRef, fit] = useHeaderFit([pillarId, state.scmUrl ? 1 : 0])
  if (!pillar) return null
  const Icon = pillar.icon
  const tone = pillar.legacy ? '#94a3b8' : pillar.accent

  return (
    <>
    <header ref={rowRef} className="relative flex-shrink-0 overflow-hidden mx-3 mt-3 flex items-center gap-3 px-3"
            style={{ height: 60, borderRadius: 20, background: bandBg(tone), boxShadow: `0 12px 30px ${tone}30, 0 3px 10px rgba(18,18,22,0.06)` }}>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={bandDots} />
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none"
           style={{ background: 'radial-gradient(circle at 88% 0%, rgba(255,255,255,0.22), transparent 55%)' }} />
      <AnimatePresence>
        {warn && (
          <motion.div key="hatch" aria-hidden="true" className="absolute inset-0 pointer-events-none"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(0,0,0,0.16) 0 10px, transparent 10px 22px)' }} />
        )}
      </AnimatePresence>
      <Icon aria-hidden="true" strokeWidth={1.3}
            style={{ position: 'absolute', right: 300, top: -46, width: 150, height: 150, color: '#fff', opacity: 0.1, transform: 'rotate(-10deg)', pointerEvents: 'none' }} />

      {/* ── left: where you are ── */}
      <div data-fit className="relative flex items-center gap-3 flex-shrink-0 min-w-0">
        <button type="button" onClick={() => dispatch({ type: 'SET_VIEW', payload: 'home' })}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 flex-shrink-0 ${focus}`}
                style={{ height: 30, fontFamily: FONT.prose, fontSize: 12.5, fontWeight: 600, ...bandGlass }}>
          <ArrowLeft size={13} aria-hidden="true" /> Home
        </button>
        <span className="grid place-items-center rounded-xl flex-shrink-0"
              style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.32)' }}>
          <Icon size={17} style={{ color: '#fff' }} aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-none">
          <div className="whitespace-nowrap" style={{ ...LBL, fontSize: 9, color: 'rgba(255,255,255,0.8)' }}>
            {pillar.run ? `Step ${String(pillar.run).padStart(2, '0')} · ` : ''}{pillar.area}
          </div>
          <h1 className="whitespace-nowrap" style={{ fontFamily: FONT.display, fontSize: 18, fontWeight: 700, letterSpacing: '-0.015em', color: '#fff', marginTop: 4 }}>
            {pillar.title}
          </h1>
        </div>
      </div>

      {/* ── middle: the brand and the author, while there is room for them ── */}
      <div className="relative flex-1 min-w-0 flex justify-center">
        {fit < 2 && (
          <div data-fit data-fit-pad="32" className="flex flex-col items-center gap-1" style={{ width: 'max-content' }}>
            <img src={airsLogo} alt="Prisma AIRS" style={{ height: 17 }} />
            <span className="whitespace-nowrap" style={{ fontFamily: FONT.prose, fontSize: 10.5, color: 'rgba(255,255,255,0.9)' }}>
              <span style={{ fontWeight: 700 }}>Sergei (SUDO) Udovenko</span>
              <span className="hidden 2xl:inline" style={{ opacity: 0.75 }}> · Systems Engineer · Palo Alto Networks</span>
            </span>
          </div>
        )}
      </div>

      {/* ── right: the pillar's controls, then the portal's ── */}
      <div data-fit className="relative flex items-center gap-2 flex-shrink-0">
        {/* The pillar's own actions read the same fit level (SessionActions). */}
        <FitCtx.Provider value={fit}>{actions}</FitCtx.Provider>
        {actions && <span aria-hidden="true" style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.25)', margin: '0 2px' }} />}
        <AnimatePresence>
          {state.scmUrl && (
            <Tip key="scm" title="SCM Console" text="Open this scan in Strata Cloud Manager">
            <motion.a href={state.scmUrl} target="_blank" rel="noopener noreferrer"
                      initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.2 }}
                              aria-label="Open this scan in Strata Cloud Manager"
                      className={`inline-flex items-center gap-1.5 rounded-full flex-shrink-0 ${fit >= FIT_LINKS ? 'justify-center' : 'pl-1.5 pr-3'} ${focus}`}
                      style={{ height: 30, ...(fit >= FIT_LINKS ? { width: 30 } : {}), fontFamily: FONT.prose, fontSize: 12, fontWeight: 600, color: '#fff', background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.34)' }}>
              <span className="grid place-items-center rounded-full" style={{ width: 20, height: 20, background: 'rgba(255,255,255,0.22)' }}>
                <ExternalLink size={11} aria-hidden="true" />
              </span>
              {/* First to give way when the row is tight, before the widgets. */}
              {fit < FIT_LINKS && 'SCM Console'}
            </motion.a>
            </Tip>
          )}
        </AnimatePresence>
        <HeaderWidgets t={t} variant="band" fit={fit} />
        <div className="flex items-center rounded-full p-0.5" style={{ background: bandGlass.background, border: bandGlass.border }}>
          <ChromeIcon label="Demo guide" onClick={() => setHelpOpen(true)}
                      tip={{ title: 'Demo guide', text: 'What this pillar shows, and how to run it in front of an audience' }}>
            <HelpCircle size={14} />
          </ChromeIcon>
        </div>
      </div>
    </header>
    {/* Outside the header: its overflow clip must never reach the drawer. */}
    <HelpDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  )
}
