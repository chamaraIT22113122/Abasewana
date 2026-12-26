import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react'
import { RESORT_CONFIG } from '../data/resortData'
import { getT } from '../data/translations'
import { useResort } from '../context/ResortContext'

export function Footer() {
  const { settings, lang } = useResort()
  const t = getT(lang)

  return (
    <footer className="mango-canopy-bg border-t border-[#2E6B38]/30 pt-14 pb-28 text-[#F8F5EC] md:pt-16 md:pb-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 border-b border-[#F8F5EC]/15 pb-12 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#F0B43C] bg-[#F8F5EC]">
                <img
                  src={RESORT_CONFIG.logo}
                  alt="Aba Sewana Family Resort"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold">Aba Sewana Family Resort</p>
                <p className="font-sinhala text-sm text-[#F0B43C]">
                  {RESORT_CONFIG.sinhalaTagline}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F8F5EC]/75">
              {t.footer.desc}
            </p>
          </div>

          {/* Explore Pages */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F0B43C]">
              {t.footer.explore}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F5EC]/80">
              <li>
                <Link to="/" className="transition hover:text-[#F0B43C]">
                  {t.footer.links.home}
                </Link>
              </li>
              <li>
                <Link to="/villas" className="transition hover:text-[#F0B43C]">
                  {t.footer.links.villas}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition hover:text-[#F0B43C]">
                  {t.footer.links.gallery}
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="transition hover:text-[#F0B43C]">
                  {t.footer.links.reviews}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-[#F0B43C]">
                  {t.footer.links.admin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F0B43C]">
              {t.footer.locationTitle}
            </h4>
            <div className="mt-4 space-y-3 text-sm text-[#F8F5EC]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B43C]" />
                <span>{settings.locationAddress}</span>
              </p>
              <a
                href={`tel:${settings.whatsappNumber}`}
                className="flex items-center gap-2.5 hover:text-[#F0B43C]"
              >
                <Phone className="h-4 w-4 text-[#F0B43C]" />
                {settings.phoneDisplay}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-[#F0B43C]"
              >
                <Mail className="h-4 w-4 text-[#F0B43C]" />
                {settings.email}
              </a>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F0B43C] px-4 py-2 text-xs font-bold text-[#13311A] transition hover:bg-[#f7c862]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F5EC]/25 px-4 py-2 text-xs font-semibold text-[#F8F5EC] transition hover:bg-[#F8F5EC]/10"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-xs text-[#F8F5EC]/55 sm:flex-row">
          <p>© {new Date().getFullYear()} Aba Sewana Family Resort • Sri Lanka</p>
          <p>Rooms • Cottages • Relax &amp; Enjoy</p>
        </div>
      </div>
    </footer>
  )
}
