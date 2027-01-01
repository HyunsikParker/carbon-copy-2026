'use client'

import { useEffect, useRef, useState } from 'react'
import { SpeakerHigh, Stop } from '@phosphor-icons/react'

const seconds = 0.48

// One short sensor beep per measured speed. Null consumes time, not audio.
export default function Player({ face, setPulse }) {
  const current = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')

  function stop() {
    const job = current.current
    if (!job) return
    current.current = null
    cancelAnimationFrame(job.frame)
    job.ctx.close().catch(() => {})
    setPulse(-1)
    setPlaying(false)
  }
  useEffect(() => {
    function hide() { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
  }, [])

  async function play() {
    if (current.current) return stop()
    setError('')
    try {
      const ctx = new AudioContext()
      const job = { ctx, frame: 0 }
      current.current = job
      setPlaying(true)
      await ctx.resume()
      if (current.current !== job) return
      const start = ctx.currentTime + 0.065
      face.values.forEach((value, i) => {
        if (value === null) return
        const t = start + i * seconds
        const beep = ctx.createOscillator()
        const volume = ctx.createGain()
        beep.frequency.value = 283 + value * 102
        volume.gain.setValueAtTime(0, t)
        volume.gain.linearRampToValueAtTime(.10, t + .012)
        volume.gain.exponentialRampToValueAtTime(.0001, t + .26)
        beep.connect(volume).connect(ctx.destination)
        beep.start(t)
        beep.stop(t + .28)
      })
      let last = -1
      function step() {
        if (current.current !== job) return
        const slot = Math.floor((ctx.currentTime - start) / seconds)
        if (slot >= face.values.length) return stop()
        if (slot !== last) setPulse(slot)
        last = slot
        job.frame = requestAnimationFrame(step)
      }
      step()
    } catch {
      stop()
      setError('Audio unavailable. Read the five slots on the graph.')
    }
  }

  return <div className="sound">
    <button type="button" className="play flex items-center gap-2" onClick={play}>
      {playing ? <Stop size={18} weight="fill"/> : <SpeakerHigh size={20}/>}
      {playing ? 'Stop' : 'Play 5 slots'}
    </button>
    {error && <span role="status">{error}</span>}
  </div>
}
