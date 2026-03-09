import { useEffect, useState, useRef } from 'react'

interface Particle {
  id: number
  x: number
  size: number
  duration: number
  delay: number
}

interface IntroSplashProps {
  onComplete: () => void
}

export default function IntroSplash({ onComplete }: IntroSplashProps) {
  const [phase, setPhase] = useState<'entering' | 'showing' | 'exiting'>('entering')
  const [particles] = useState<Particle[]>(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 4 + 3,
      delay: Math.random() * 2,
    }))
  )
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    timerRef.current = setTimeout(() => setPhase('showing'), 100)
    const exitTimer = setTimeout(() => setPhase('exiting'), 2600)
    const completeTimer = setTimeout(onComplete, 3200)
    return () => {
      clearTimeout(timerRef.current)
      clearTimeout(exitTimer)
      clearTimeout(completeTimer)
    }
  }, [onComplete])

  return (
    <div
      className="intro-overlay"
      style={{
        opacity: phase === 'exiting' ? 0 : 1,
        transform: phase === 'exiting' ? 'scale(1.04)' : 'scale(1)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
        pointerEvents: phase === 'exiting' ? 'none' : 'all',
      }}
    >
      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map(p => (
          <div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: `${p.x}%`,
              width: p.size,
              height: p.size,
              background: `hsl(43 57% 54% / ${0.4 + Math.random() * 0.4})`,
              bottom: '-10px',
              animation: `particleRise ${p.duration}s ${p.delay}s linear infinite`,
            }}
          />
        ))}
      </div>

      {/* Radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, hsl(43 57% 54% / 0.12), transparent)',
        }}
      />

      {/* Logo container */}
      <div
        className="relative flex flex-col items-center gap-6 text-center"
        style={{
          opacity: phase === 'entering' ? 0 : 1,
          transform: phase === 'entering' ? 'scale(0.7) translateY(30px)' : 'scale(1) translateY(0)',
          transition: 'opacity 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
          filter: phase === 'entering' ? 'blur(10px)' : 'blur(0)',
        }}
      >
        {/* Logo diamond icon */}
        <div
          className="relative"
          style={{ animation: 'goldPulse 2s ease-in-out infinite' }}
        >
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, hsl(43 57% 54%), hsl(43 70% 65%))',
              boxShadow: '0 0 60px hsl(43 57% 54% / 0.5)',
              transform: 'rotate(45deg)',
            }}
          >
            <span
              className="text-3xl font-black"
              style={{
                color: 'hsl(240 20% 7%)',
                transform: 'rotate(-45deg)',
                fontFamily: 'Tajawal, sans-serif',
              }}
            >
              WB
            </span>
          </div>
        </div>

        {/* Store name */}
        <div>
          <h1
            className="intro-logo-text text-5xl md:text-7xl font-black leading-none mb-2"
            style={{
              animation: phase !== 'entering' ? 'gradientShift 3s ease-in-out infinite' : 'none',
            }}
          >
            ستايل شوب
          </h1>
          <p
            className="text-lg md:text-xl font-medium"
            style={{
              color: 'hsl(43 40% 65%)',
              letterSpacing: '0.15em',
              animation: phase !== 'entering' ? 'textReveal 0.8s 0.3s ease-out both' : 'none',
            }}
          >
            WB STYLE SHOP
          </p>
        </div>

        {/* Tagline */}
        <p
          className="text-sm md:text-base font-light max-w-xs"
          style={{
            color: 'hsl(43 30% 60%)',
            opacity: phase !== 'entering' ? 1 : 0,
            transition: 'opacity 0.6s 0.5s ease',
          }}
        >
          الأناقة في كل قطعة
        </p>

        {/* Loading bar */}
        <div
          className="w-48 h-0.5 rounded-full overflow-hidden"
          style={{ background: 'hsl(240 12% 20%)' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, hsl(43 57% 54%), hsl(43 70% 65%))',
              width: phase === 'entering' ? '0%' : phase === 'showing' ? '100%' : '100%',
              transition: 'width 2s ease-out',
            }}
          />
        </div>
      </div>
    </div>
  )
}
