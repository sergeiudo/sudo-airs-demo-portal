import React, { useState } from 'react'
import { FileText, Sun, Moon, Waves } from 'lucide-react'
import { useAppContext } from '../../context/AppContext'
import { Tip } from './Tip'
import { AskAirsButton } from './askairs/AskAirs'
import { RegionsButton } from './RegionsPanel'
import { ServerStatusButton } from './ServerStatus'
import { FitCtx, useWidgetFit, FIT_ICONS, useHeaderFit, pillBox, pillClass } from './headerFit'

/**
 * HeaderWidgets — the portal's widgets, the same five on every page, in the
 * same order and the same labelled-pill style:
 *
 *   Ask AIRS · AIRS regions · Server · ready · Release notes · Streaming · off · Theme · dark
 *
 * `variant="bar"` sits on a light app bar (home, release notes, the top bar of
 * the pillars without a native header); `variant="band"` is white glass on a
 * pillar's coloured header (PillarHeader). `current="releaseNotes"` marks that
 * page's own pill instead of linking to itself.
 *
 * Fitting: five labelled pills plus a pillar's own controls outgrow a 1440px
 * header. Each header measures itself (`useHeaderFit`) and steps down only as
 * far as it must — 0 everything · 1 the TopBar's sub-label goes · 2 the brand
 * lockup goes · 3 the state words go ("· ready") · 4 the SCM Console link
 * goes icon-only · 5 the pillar's actions do (New session) · 6 the widgets
 * become icons, their Tips still saying what each one is. The widgets are
 * last on purpose: the SCM link appearing on the first scan used to collapse
 * them all. A header without a given extra simply passes through that step.
 */

/**
 * The mini switch inside a toggle pill — the same track-and-knob shape as the
 * AIRS switch, so "this is on/off" reads without the label. On a band it is
 * white glass; on a bar, the pill's tone when on and a quiet grey when off.
 */
function PillSwitch({ t, band, on, tone }) {
  const track = on
    ? { background: tone, border: `1px solid ${band ? 'rgba(255,255,255,0.9)' : tone}` }
    : { background: band ? 'rgba(255,255,255,0.18)' : t.sunken, border: `1px solid ${band ? 'rgba(255,255,255,0.45)' : t.inkFaint}` }
  return (
    <span aria-hidden="true" className="relative inline-block flex-shrink-0"
          style={{ width: 26, height: 14, borderRadius: 7, transition: 'background 160ms ease, border-color 160ms ease', ...track }}>
      <span className="absolute" style={{
        top: 1, left: on ? 13 : 1, width: 10, height: 10, borderRadius: '50%',
        background: on ? '#fff' : band ? 'rgba(255,255,255,0.8)' : t.inkFaint,
        boxShadow: on ? '0 1px 3px rgba(0,0,0,0.35)' : 'none',
        transition: 'left 160ms ease, background 160ms ease',
      }} />
    </span>
  )
}

/**
 * A labelled pill in either variant — the shape every header widget shares.
 * `toggle` (true/false) makes it a switch: a mini track-and-knob after the
 * label, a tinted pill when on, and — once the header has squeezed it to an
 * icon — a dot on the icon, so the state survives every fit level.
 */
export function HeaderPill({ t, variant = 'bar', icon: Icon, iconColor, label, state, onClick, current = false, disabled = false, ariaLabel, tip, toggle, toggleTone }) {
  const band = variant === 'band'
  const fit = useWidgetFit()
  const [hot, setHot] = useState(false)
  const iconOnly = fit >= FIT_ICONS
  const inert = current || disabled
  const isSwitch = typeof toggle === 'boolean' && !disabled
  const on = isSwitch && toggle
  const tone = toggleTone ?? t.live
  const box = pillBox({ t, band, iconOnly, active: current || (hot && !disabled), border: current ? `${t.live}66` : undefined })
  // An "on" switch carries its tone on the pill itself, not only on the knob.
  const onBox = on
    ? band
      ? { boxShadow: `inset 0 0 0 1.5px ${tone}, 0 4px 12px ${tone}55` }
      : { background: hot ? `${tone}2b` : `${tone}1c`, border: `1px solid ${tone}88` }
    : {}
  // `disabled` is aria-disabled, not the attribute: a disabled button fires no
  // mouse events, and its Tip is the one place that says why it is off.
  const button = (
    <button type="button" onClick={inert ? undefined : onClick} aria-label={ariaLabel ?? (iconOnly ? `${label}${state ? `: ${state}` : ''}` : undefined)} aria-current={current ? 'page' : undefined}
            aria-disabled={disabled || undefined}
            role={isSwitch ? 'switch' : undefined} aria-checked={isSwitch ? on : undefined}
            onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)}
            className={pillClass(band)}
            style={{ ...box, ...onBox, cursor: inert ? 'default' : 'pointer', opacity: disabled ? 0.6 : 1 }}>
      <span className="relative inline-flex">
        <Icon size={14} style={{ color: band ? '#fff' : iconColor ?? t.inkDim }} aria-hidden="true" />
        {on && iconOnly && (
          <span aria-hidden="true" className="absolute rounded-full"
                style={{ top: -3, right: -4, width: 8, height: 8, background: tone, border: `1.5px solid ${band ? '#fff' : t.panel}` }} />
        )}
      </span>
      {!iconOnly && <span>{label}{state && fit < 3 && <span style={{ fontWeight: 500, color: band ? 'rgba(255,255,255,0.82)' : t.inkDim }}> · {state}</span>}</span>}
      {isSwitch && !iconOnly && <PillSwitch t={t} band={band} on={on} tone={tone} />}
    </button>
  )
  return tip ? <Tip title={tip.title} text={tip.text}>{button}</Tip> : button
}

export function ReleaseNotesButton({ t, variant, current }) {
  const { dispatch } = useAppContext()
  return (
    <HeaderPill t={t} variant={variant} icon={FileText} iconColor={t.live} label="Release notes" current={current}
                onClick={() => dispatch({ type: 'SET_VIEW', payload: 'releaseNotes' })}
                tip={current ? null : { title: 'Release notes', text: 'Every Prisma AIRS feature and AI Gateway release, month by month — from docs.paloaltonetworks.com and the gateway changelog' }} />
  )
}

/**
 * Where the Streaming switch changes anything. It is wired to the SCM AI-GW
 * target of the runtime console; elsewhere the pill says "n/a here" and its Tip
 * says why, rather than offering a switch that does nothing.
 */
function streamingScope(view, target) {
  if (view === 'apiIntercept') {
    return target === 'aigw'
      ? { applies: true }
      : { applies: false, why: 'Streaming is wired to the SCM AI Gateway target. The Runtime API targets (Vertex, Bedrock, Azure) scan the whole answer before it is shown, so the switch changes nothing here. Pick the AI-GW target to use it.' }
  }
  if (view === 'ministryHealth' || view === 'llmGateway') {
    return { applies: false, why: "This pillar's chat always streams, so the switch has nothing to change here. AIRS Runtime & AI-GW shows the streamed and buffered behaviour side by side." }
  }
  return { applies: false, why: 'No chat on this page is affected. The switch applies to the SCM AI Gateway target in AIRS Runtime & AI-GW.' }
}

export function StreamingButton({ t, variant }) {
  const { state, dispatch } = useAppContext()
  const on = state.streaming
  const scope = streamingScope(state.activeView, state.streamTarget)
  if (!scope.applies) {
    return (
      <HeaderPill t={t} variant={variant} icon={Waves} iconColor={t.inkFaint} label="Streaming" state="n/a here" disabled
                  ariaLabel="Streaming: not applicable on this page"
                  tip={{ title: 'Streaming · n/a here', text: scope.why }} />
    )
  }
  return (
    <HeaderPill t={t} variant={variant} icon={Waves} iconColor={on ? t.warn : t.inkDim} label="Streaming" state={on ? 'on' : 'off'}
                onClick={() => dispatch({ type: 'TOGGLE_STREAMING' })}
                // Amber, like the "flagged after delivery" verdict it leads to:
                // on is the setting where the output scan cannot enforce.
                toggle={on} toggleTone={t.warn}
                ariaLabel="Streaming"
                tip={{
                  title: on ? 'Streaming on' : 'Streaming off',
                  text: on
                    ? 'On: answers stream token by token; the AIRS output scan then only reports, it cannot block. Prompts that call MCP tools still run unstreamed.'
                    : 'Off: the gateway waits for the whole answer, so the AIRS output scan can withhold it. On: answers stream token by token; the output scan then only reports, it cannot block.',
                }} />
  )
}

export function ThemeButton({ t, variant }) {
  const { state, dispatch } = useAppContext()
  const dark = state.isDark
  return (
    <HeaderPill t={t} variant={variant} icon={dark ? Moon : Sun} iconColor={dark ? '#9DB6FA' : '#E8A33D'} label="Theme" state={dark ? 'dark' : 'light'}
                onClick={() => dispatch({ type: 'TOGGLE_THEME' })} ariaLabel={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                tip={{ title: dark ? 'Dark theme' : 'Light theme', text: `Switch the whole portal to the ${dark ? 'light' : 'dark'} theme` }} />
  )
}

export function HeaderWidgets({ t, variant = 'bar', current = null, fit = 0 }) {
  return (
    <FitCtx.Provider value={fit}>
      <AskAirsButton t={t} variant={variant} />
      <RegionsButton t={t} variant={variant} />
      <ServerStatusButton t={t} variant={variant} />
      <ReleaseNotesButton t={t} variant={variant} current={current === 'releaseNotes'} />
      <StreamingButton t={t} variant={variant} />
      <ThemeButton t={t} variant={variant} />
    </FitCtx.Provider>
  )
}

export { useHeaderFit }
