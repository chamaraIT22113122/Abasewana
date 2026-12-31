import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RESORT_CONFIG } from '../data/resortData'
import { useResort } from '../context/ResortContext'

interface LogoSplashLoaderProps {
  /** Total visible duration in ms before exit transition begins */
  durationMs?: number
}

export function LogoSplashLoader({ durationMs = 1450 }: LogoSplashLoaderProps) {
  const [visible, setVisible] = useState(true)
  const prefersReducedMotion = useReducedMotion()
  const { lang } = useResort()

  useEffect(() => {
    const holdTime = prefersReducedMotion ? 350 : durationMs
    const timer = window.setTimeout(() => {
      setVisible(false)
    }, holdTime)

    return () => window.clearTimeout(timer)
  }, [durationMs, prefersReducedMotion])

  useEffect(() => {
    if (!visible) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="aba-sewana-splash"
          role="status"
          aria-live="polite"
          aria-label="Loading Aba Sewana Family Resort"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0.2 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          className="mango-canopy-bg fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-6 select-none"
        >
          {/* Ambient golden sunrise aura behind the logo */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{
              opacity: [0, 0.85, 0.6],
              scale: [0.72, 1.08, 1],
            }}
            transition={{
              duration: prefersReducedMotion ? 0.2 : 1.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(240,180,60,0.32)_0%,rgba(217,146,30,0.1)_45%,transparent_72%)] blur-2xl sm:h-96 sm:w-96"
          />

          {/* Center Logo Medallion + Animated Golden Ring */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.82 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
            transition={{
              duration: prefersReducedMotion ? 0.2 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex items-center justify-center"
          >
            {/* Outer decorative SVG ring that draws itself */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              className="h-44 w-44 -rotate-90 sm:h-52 sm:w-52"
            >
              {/* Subtle static hairline track */}
              <circle
                cx="110"
                cy="110"
                r="102"
                fill="none"
                stroke="rgba(240, 180, 60, 0.16)"
                strokeWidth="1.5"
              />
              {/* Animated golden progress ring */}
              <motion.circle
                cx="110"
                cy="110"
                r="102"
                fill="none"
                stroke="url(#abaSewanaGoldGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: prefersReducedMotion ? 1 : 0, opacity: 0.6 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 1.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              <defs>
                <linearGradient id="abaSewanaGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F0B43C" />
                  <stop offset="50%" stopColor="#FBF1D9" />
                  <stop offset="100%" stopColor="#D9921E" />
                </linearGradient>
              </defs>
            </svg>

            {/* Orbiting golden dot accent */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ rotate: 0, opacity: 0 }}
                animate={{ rotate: 360, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0"
              >
                <span className="absolute top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#FBF1D9] shadow-[0_0_12px_3px_rgba(240,180,60,0.85)]" />
              </motion.div>
            )}

            {/* Circular Logo Image Container */}
            <div className="absolute h-36 w-36 overflow-hidden rounded-full border-2 border-[#F0B43C]/80 bg-[#F8F5EC] shadow-[0_20px_60px_rgba(0,0,0,0.5)] sm:h-42 sm:w-42">
              <motion.img
                src={RESORT_CONFIG.logo}
                alt="Aba Sewana Family Resort Logo"
                initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.12 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover"
              />

              {/* Diagonal golden light sheen sweep across the logo */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-140%' }}
                  animate={{ x: '220%' }}
                  transition={{
                    delay: 0.35,
                    duration: 0.85,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
              )}
            </div>
          </motion.div>

          {/* Brand Name & Tagline */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{
              delay: prefersReducedMotion ? 0 : 0.22,
              duration: prefersReducedMotion ? 0.2 : 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-7 text-center"
          >
            <p className="font-display text-3xl font-semibold tracking-wide text-[#F8F5EC] sm:text-4xl">
              {lang === 'si' ? 'අඹ Sewana' : 'Aba Sewana'}
            </p>
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#F0B43C] sm:text-[11px]">
              {lang === 'si' ? 'පවුලේ නිවාඩු නිකේතනය • අනුරාධපුර' : 'Family Resort • Anuradhapura'}
            </p>
            <p className="font-sinhala mt-2.5 text-xs tracking-wide text-[#F8F5EC]/70">
              {RESORT_CONFIG.sinhalaTagline}
            </p>
          </motion.div>

          {/* Minimal golden shimmer bar */}
          <div
            aria-hidden="true"
            className="mt-6 h-[2px] w-28 overflow-hidden rounded-full bg-[#F8F5EC]/15"
          >
            <motion.div
              initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : (durationMs - 150) / 1000,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: 'left' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#D9921E] via-[#FBF1D9] to-[#F0B43C]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
