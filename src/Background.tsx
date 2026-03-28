import { useEffect, useRef } from 'react'

interface Props {
  theme: 'dark' | 'light'
}

export function ParticleCanvas(_props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cvs = canvas
    const c = ctx
    let animId = 0
    let mouseX = -9999
    let mouseY = -9999
    const COUNT = 35

    const px: number[] = []
    const py: number[] = []
    const pvx: number[] = []
    const pvy: number[] = []
    const psize: number[] = []
    const popacity: number[] = []

    function init() {
      for (let i = 0; i < COUNT; i++) {
        px[i] = Math.random() * cvs.width
        py[i] = Math.random() * cvs.height
        pvx[i] = (Math.random() - 0.5) * 0.4
        pvy[i] = (Math.random() - 0.5) * 0.4
        psize[i] = Math.random() * 3 + 1.5
        popacity[i] = Math.random() * 0.35 + 0.35
      }
    }

    function resize() {
      cvs.width = cvs.offsetWidth
      cvs.height = cvs.offsetHeight
      init()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cvs)

    function step(i: number) {
      px[i] = px[i] + pvx[i]
      py[i] = py[i] + pvy[i]
      const dx = px[i] - mouseX
      const dy = py[i] - mouseY
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 100 && dist > 0.1) {
        const f = ((100 - dist) / 100) * 0.5
        pvx[i] = pvx[i] + (dx / dist) * f
        pvy[i] = pvy[i] + (dy / dist) * f
      }
      const spd = Math.sqrt(pvx[i] * pvx[i] + pvy[i] * pvy[i])
      if (spd > 2.5) {
        pvx[i] = (pvx[i] / spd) * 2.5
        pvy[i] = (pvy[i] / spd) * 2.5
      }
      pvx[i] = pvx[i] * 0.98
      pvy[i] = pvy[i] * 0.98
      if (px[i] < 0) px[i] = cvs.width
      if (px[i] > cvs.width) px[i] = 0
      if (py[i] < 0) py[i] = cvs.height
      if (py[i] > cvs.height) py[i] = 0
    }

    function draw(t: 'dark' | 'light') {
      c.clearRect(0, 0, cvs.width, cvs.height)
      const dark = t === 'dark'
      // Draw connections
      for (let i = 0; i < COUNT; i++) {
        for (let j = i + 1; j < COUNT; j++) {
          const dx = px[i] - px[j]
          const dy = py[i] - py[j]
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 160) {
            const alpha = (1 - d / 160) * (dark ? 0.30 : 0.20)
            c.beginPath()
            c.moveTo(px[i], py[i])
            c.lineTo(px[j], py[j])
            c.strokeStyle = dark
              ? 'rgba(100,220,255,' + alpha.toFixed(3) + ')'
              : 'rgba(80,80,200,' + alpha.toFixed(3) + ')'
            c.lineWidth = 0.8
            c.stroke()
          }
        }
      }
      // Draw particles
      for (let i = 0; i < COUNT; i++) {
        c.beginPath()
        c.arc(px[i], py[i], psize[i], 0, 6.2832)
        c.fillStyle = dark
          ? 'rgba(100,220,255,' + popacity[i].toFixed(3) + ')'
          : 'rgba(80,80,200,' + popacity[i].toFixed(3) + ')'
        c.fill()
        step(i)
      }
    }

    function loop() {
      const currentTheme = document.querySelector('.root')?.classList.contains('dark') ? 'dark' : 'light'
      draw(currentTheme)
      animId = requestAnimationFrame(loop)
    }

    function onMove(e: MouseEvent) {
      const rect = cvs.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    }

    cvs.addEventListener('mousemove', onMove)
    cvs.addEventListener('mouseleave', function () { mouseX = -9999; mouseY = -9999 })
    loop()

    return function () {
      cancelAnimationFrame(animId)
      ro.disconnect()
      cvs.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'all' }}
    />
  )
}
