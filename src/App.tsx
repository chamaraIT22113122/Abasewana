import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { CalendarDays, Camera, Home, MessageCircle, Star } from 'lucide-react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { BookingModal } from './components/BookingModal'
import { RouteSeo } from './components/RouteSeo'
import { LogoSplashLoader } from './components/LogoSplashLoader'
import { HomePage } from './pages/HomePage'
import { VillasPage } from './pages/VillasPage'
import { GalleryPage } from './pages/GalleryPage'
import { ReviewsPage } from './pages/ReviewsPage'
import { AdminPage } from './pages/AdminPage'
import { useResort } from './context/ResortContext'
import { getT } from './data/translations'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export default function App() {
  const { settings, lang } = useResort()
  const t = getT(lang)
  const [bookingState, setBookingState] = useState<{
    open: boolean
    optionId: string
    checkIn: string
    checkOut: string
    guests: number
  }>({
    open: false,
    optionId: 'villa1-full',
    checkIn: '',
    checkOut: '',
    guests: 6,
  })

  const handleOpenBooking = (optionId = 'villa1-full', checkIn = '', checkOut = '') => {
    setBookingState((prev) => ({
      ...prev,
      open: true,
      optionId,
      checkIn: checkIn || prev.checkIn,
      checkOut: checkOut || prev.checkOut,
    }))
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F5EC] text-[#172118]">
      <LogoSplashLoader />
      <RouteSeo />
      <ScrollToTop />
      <Navbar onOpenBooking={(id) => handleOpenBooking(id)} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenBooking={(id) => handleOpenBooking(id)} />} />
          <Route
            path="/villas"
            element={<VillasPage onBookOption={(id, ci, co) => handleOpenBooking(id, ci, co)} />}
          />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>

      <Footer />

      {/* Floating WhatsApp Concierge (Desktop) */}
      <a
        href={`https://wa.me/${settings.whatsappNumber}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-6 bottom-6 z-40 hidden items-center gap-2 rounded-full bg-[#13311A] px-4 py-3 text-xs font-bold text-[#F8F5EC] shadow-lg ring-1 ring-[#F0B43C]/60 transition hover:scale-105 hover:bg-[#1D4A27] md:inline-flex"
      >
        <MessageCircle className="h-4 w-4 text-[#F0B43C]" />
        {t.whatsappConcierge}
      </a>

      {/* Eye-Catching Floating Mobile App Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed right-3 bottom-3 left-3 z-40 flex items-center justify-between rounded-full border border-[#F0B43C]/30 bg-[#102815]/95 px-2.5 py-2 text-[#F8F5EC] shadow-[0_14px_40px_rgba(10,25,13,0.45)] backdrop-blur-xl md:hidden"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
              isActive ? 'bg-[#F8F5EC]/15 text-[#F0B43C]' : 'text-[#F8F5EC]/75'
            }`
          }
        >
          <Home className="h-4 w-4" />
          <span>{lang === 'si' ? 'මුල්' : 'Home'}</span>
        </NavLink>
        <NavLink
          to="/villas"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
              isActive ? 'bg-[#F8F5EC]/15 text-[#F0B43C]' : 'text-[#F8F5EC]/75'
            }`
          }
        >
          <CalendarDays className="h-4 w-4" />
          <span>{lang === 'si' ? 'විලා' : 'Villas'}</span>
        </NavLink>
        <NavLink
          to="/gallery"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
              isActive ? 'bg-[#F8F5EC]/15 text-[#F0B43C]' : 'text-[#F8F5EC]/75'
            }`
          }
        >
          <Camera className="h-4 w-4" />
          <span>{lang === 'si' ? 'ගැලරි' : 'Photos'}</span>
        </NavLink>
        <NavLink
          to="/reviews"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
              isActive ? 'bg-[#F8F5EC]/15 text-[#F0B43C]' : 'text-[#F8F5EC]/75'
            }`
          }
        >
          <Star className="h-4 w-4" />
          <span>{lang === 'si' ? 'අදහස්' : 'Reviews'}</span>
        </NavLink>
        <button
          type="button"
          onClick={() => handleOpenBooking()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F0B43C] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#13311A] shadow-md active:scale-95"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {lang === 'si' ? 'වෙන්කරන්න' : 'Book'}
        </button>
      </nav>

      <BookingModal
        open={bookingState.open}
        initialOptionId={bookingState.optionId}
        initialCheckIn={bookingState.checkIn}
        initialCheckOut={bookingState.checkOut}
        initialGuests={bookingState.guests}
        onClose={() => setBookingState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  )
}
