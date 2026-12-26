import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CalendarDays, Languages, Lock, Menu, Moon, Sun, X } from 'lucide-react'
import { motion } from 'motion/react'
import { RESORT_CONFIG } from '../data/resortData'
import { useResort } from '../context/ResortContext'

interface NavbarProps {
  onOpenBooking: (optionId?: string) => void
}

export function Navbar({ onOpenBooking }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const { lang, theme, toggleLang, toggleTheme } = useResort()

  const isDarkHeroPage = pathname === '/'

  const navItems = [
    { label: lang === 'si' ? 'මුල් පිටුව' : 'Home', to: '/' },
    { label: lang === 'si' ? 'විලා සහ දින' : 'Villas & Calendar', to: '/villas' },
    { label: lang === 'si' ? 'ගැලරිය' : 'Gallery', to: '/gallery' },
    { label: lang === 'si' ? 'අදහස්' : 'Reviews', to: '/reviews' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const useSolidBar = scrolled || !isDarkHeroPage
  const isEvening = theme === 'evening'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 pt-2.5 transition-all duration-300 sm:px-5 sm:pt-3.5 lg:px-8">
      <div
        className={`mx-auto flex w-full max-w-[1680px] items-center justify-between gap-2 transition-all duration-500 ${
          useSolidBar
            ? isEvening
              ? 'rounded-full border border-[#F0B43C]/20 bg-[#0F2014]/92 px-3.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6 sm:py-2.5'
              : 'rounded-full border border-[#DCE3D6]/90 bg-[#F8F5EC]/94 px-3.5 py-2 shadow-[0_12px_40px_rgba(19,49,26,0.1)] backdrop-blur-xl sm:px-6 sm:py-2.5'
            : 'rounded-full border border-[#F8F5EC]/15 bg-[#0E2413]/50 px-3.5 py-2 backdrop-blur-md sm:px-6 sm:py-2.5'
        }`}
      >
        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-[#D9921E] bg-[#F8F5EC] shadow-sm transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
            <img
              src={RESORT_CONFIG.logo}
              alt="Aba Sewana Family Resort"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="leading-tight">
            <span
              className={`block font-display text-xl font-semibold tracking-tight sm:text-2xl ${
                useSolidBar && !isEvening ? 'text-[#13311A]' : 'text-[#F8F5EC]'
              }`}
            >
              {lang === 'si' ? 'අඹ Sewana' : 'Aba Sewana'}
            </span>
            <span
              className={`block text-[9px] font-bold uppercase tracking-[0.24em] ${
                useSolidBar && !isEvening ? 'text-[#D9921E]' : 'text-[#F0B43C]'
              }`}
            >
              {lang === 'si' ? 'පවුලේ නිවාඩු නිකේතනය' : 'Mango Shade Resort'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? useSolidBar && !isEvening
                      ? 'text-[#F8F5EC]'
                      : 'text-[#13311A]'
                    : useSolidBar && !isEvening
                      ? 'text-[#172118]/75 hover:text-[#13311A]'
                      : 'text-[#F8F5EC]/85 hover:text-[#F8F5EC]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 -z-10 rounded-full ${
                      useSolidBar && !isEvening ? 'bg-[#13311A]' : 'bg-[#F8F5EC]'
                    }`}
                  />
                )}
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Right Controls: Language, Theme, Admin, Book */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleLang}
            title="Switch English / Sinhala"
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-2 text-xs font-bold transition ${
              useSolidBar && !isEvening
                ? 'border-[#DCE3D6] bg-white/80 text-[#13311A] hover:border-[#13311A]'
                : 'border-[#F8F5EC]/25 text-[#F8F5EC] hover:bg-[#F8F5EC]/15'
            }`}
          >
            <Languages className="h-3.5 w-3.5 text-[#D9921E]" />
            {lang === 'en' ? 'සිං' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Daylight / Evening Mango Glow"
            title={theme === 'day' ? 'Switch to Evening Mango Glow' : 'Switch to Daylight'}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition ${
              useSolidBar && !isEvening
                ? 'border-[#DCE3D6] bg-white/80 text-[#13311A] hover:border-[#13311A]'
                : 'border-[#F8F5EC]/25 text-[#F0B43C] hover:bg-[#F8F5EC]/15'
            }`}
          >
            {theme === 'day' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <Link
            to="/admin"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition ${
              useSolidBar && !isEvening
                ? 'border-[#DCE3D6] bg-white/80 text-[#4E5B50] hover:border-[#13311A] hover:text-[#13311A]'
                : 'border-[#F8F5EC]/25 text-[#F8F5EC]/85 hover:bg-[#F8F5EC]/15'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>

          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D9921E] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#13311A] shadow-sm transition hover:bg-[#F0B43C] active:scale-[0.97]"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            {lang === 'si' ? 'වෙන්කරන්න' : 'Book Stay'}
          </button>
        </div>

        {/* Mobile Quick Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${
              useSolidBar && !isEvening
                ? 'border-[#DCE3D6] bg-white text-[#13311A]'
                : 'border-[#F8F5EC]/30 bg-[#13311A]/60 text-[#F0B43C]'
            }`}
          >
            {theme === 'day' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
              useSolidBar && !isEvening
                ? 'border-[#DCE3D6] bg-white text-[#13311A]'
                : 'border-[#F8F5EC]/30 bg-[#13311A]/60 text-[#F8F5EC]'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Full-Height Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-[76px] bottom-0 z-50 overflow-y-auto border-t border-[#DCE3D6] bg-[#F8F5EC]/98 px-6 py-8 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-2xl px-5 py-4 font-display text-2xl font-medium transition ${
                    isActive
                      ? 'bg-[#13311A] text-[#F8F5EC]'
                      : 'border border-[#DCE3D6] bg-white text-[#13311A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DCE3D6] bg-white py-3.5 text-sm font-bold text-[#13311A]"
              >
                <Languages className="h-4 w-4 text-[#D9921E]" />
                {lang === 'en' ? 'සිංහල' : 'English'}
              </button>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DCE3D6] bg-[#E6EFE3]/80 py-3.5 text-sm font-semibold text-[#13311A]"
              >
                <Lock className="h-4 w-4" />
                Admin
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onOpenBooking()
              }}
              className="mt-2 w-full rounded-full bg-[#D9921E] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#13311A]"
            >
              {lang === 'si' ? 'දැන් වෙන්කරවා ගන්න' : 'Check Availability & Book'}
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
