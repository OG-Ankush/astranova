'use client'

import { useEffect, useState } from 'react'

const MESSAGES = [
  ['INITIALIZING COSMIC ENGINES', "The universe didn't build itself."],
  ['CALIBRATING STAR MAPS', 'Your destination is beyond ordinary.'],
  ['SYNCHRONIZING GALACTIC NETWORK', 'Connecting you to another dimension.'],
  ['CHARGING HYPERDRIVE', 'Ordinary loading is so last universe.'],
  ['BYPASSING LIGHT SPEED', 'Einstein asked us not to do this.'],
  ['OPENING THE STARGATE', 'Reality is about to get an upgrade.'],
  ['ESTABLISHING ORBIT', "You're right where the universe wants you."],
  ['PREPARING LAUNCH SEQUENCE', "Strap in. We're going somewhere."],
] as const

export function AstraBootScreen() {
  const [visible, setVisible] = useState(true)
  const [replayKey, setReplayKey] = useState(0)
  const [message, setMessage] = useState<(typeof MESSAGES)[number]>(MESSAGES[0])

  useEffect(() => {
    setMessage(MESSAGES[Math.floor(Math.random() * MESSAGES.length)])
    const timer = window.setTimeout(() => setVisible(false), 5000)
    return () => window.clearTimeout(timer)
  }, [replayKey])

  if (!visible) return null

  return (
    <div className="astra-boot" role="status" aria-live="polite" aria-label="Loading AstraNOVA">
      <div className="astra-boot-stars" aria-hidden="true" />
      <div className="astra-boot-nebula" aria-hidden="true" />
      <div className="astra-boot-content">
        <div className="astra-boot-orbit" aria-hidden="true">
          <span className="astra-boot-planet" />
          <span className="astra-boot-ring astra-boot-ring-one" />
          <span className="astra-boot-ring astra-boot-ring-two" />
          <span className="astra-boot-thruster" />
        </div>
        <div className="astra-boot-brand">ASTRA<span>NOVA</span></div>
        <div className="astra-boot-title">{message[0]}<b>|</b></div>
        <p>{message[1]}</p>
        <div className="astra-boot-progress"><span /></div>
        <button type="button" className="astra-boot-replay" onClick={() => { setVisible(true); setReplayKey((key) => key + 1) }}>REPLAY BOOT SEQUENCE</button>
      </div>
    </div>
  )
}
