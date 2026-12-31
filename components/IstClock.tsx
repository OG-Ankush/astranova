'use client'

import { useEffect, useState } from 'react'

const IST_FORMAT: Intl.DateTimeFormatOptions = {
  timeZone: 'Asia/Kolkata',
  hour12: true,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}

export function IstClock() {
  const [time, setTime] = useState<string>('')

  useEffect(() => {
    const updateTime = () => setTime(new Date().toLocaleString('en-IN', IST_FORMAT))

    updateTime()
    const interval = window.setInterval(updateTime, 1000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <span>
      IST: <b className="text-cyan-300">{time || 'Syncing...'}</b>
    </span>
  )
}

export default IstClock
