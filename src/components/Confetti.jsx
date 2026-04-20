import { useEffect, useRef } from 'react'

const COLORS = ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#1D4ED8', '#7C3AED', '#A78BFA', '#FCD34D', '#34D399', '#F87171']

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

export default function Confetti({ active }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!active) return

    const container = containerRef.current
    if (!container) return

    const pieces = []
    const total = 120

    for (let i = 0; i < total; i++) {
      const el = document.createElement('div')
      const size = randomBetween(6, 14)
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const left = randomBetween(0, 100)
      const delay = randomBetween(0, 1.2)
      const duration = randomBetween(2.5, 4.5)
      const isCircle = Math.random() > 0.5

      el.style.cssText = `
        position: fixed;
        top: -20px;
        left: ${left}vw;
        width: ${size}px;
        height: ${isCircle ? size : size * 0.4}px;
        background: ${color};
        border-radius: ${isCircle ? '50%' : '2px'};
        animation: confetti-fall ${duration}s ease-in ${delay}s forwards,
                   confetti-sway ${randomBetween(1, 2)}s ease-in-out ${delay}s infinite;
        opacity: 1;
        z-index: 9999;
        pointer-events: none;
      `

      container.appendChild(el)
      pieces.push(el)
    }

    const cleanup = setTimeout(() => {
      pieces.forEach(p => p.remove())
    }, 6000)

    return () => {
      clearTimeout(cleanup)
      pieces.forEach(p => p.remove())
    }
  }, [active])

  return <div ref={containerRef} className="pointer-events-none" />
}
