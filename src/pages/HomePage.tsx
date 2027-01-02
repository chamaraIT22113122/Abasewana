import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AirVent,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Car,
  Leaf,
  MapPin,
  Navigation,
  Quote,
  Sparkles,
  Star,
  Trees,
  UtensilsCrossed,
  Volume2,
} from 'lucide-react'
import { motion } from 'motion/react'
import { RESORT_CONFIG, VILLAS, buildGoogleMapsEmbedUrl, formatLkr } from '../data/resortData'
import { getT } from '../data/translations'
import { useResort } from '../context/ResortContext'
import { assetUrl } from '../utils/assetUrl'
import { AnuradhapuraFaqSection } from '../components/AnuradhapuraFaqSection'

interface HomePageProps {
  onOpenBooking: (optionId?: string) => void
}

const HERO_SLIDES = [
  {
    src: assetUrl('/images/enhanced/villa1-exterior-hero.jpg'),
    badge: 'Villa 01 • Up to 15 Guests',
    title: 'Mango Canopy Two-Story Villa',
    rate: 'LKR 15,000 / night',
    sub: '2 AC Rooms • 4 Triple Beds • Full Kitchen & Fridge',
  },
  {
    src: assetUrl('/images/enhanced/villa2-exterior-hero.jpg'),
    badge: 'Villa 02 • Up to 10 Guests',
    title: 'The Garden Cottage Villa',
    rate: 'LKR 8,000 / night',
    sub: '2 AC Rooms • Teak Lounge • Kitchen & Washing Machine',
  },
]

const MARQUEE_ITEMS = [
  'Shady Mango Tree Grounds',
  '100% Air-Conditioned Rooms',
  'Hot Water Washrooms',
  'Gas & Rice Cookers',
  'In-Villa Washing Machine',
  'Sound Speakers Included',
  'Spacious Van & Car Parking',
  'Up to 25 Guests Combined',
]

export function HomePage({ onOpenBooking }: HomePageProps) {
  const [slideIdx, setSlideIdx] = useState(0)
  const { reviews, galleryPhotos, settings, lang } = useResort()
  const t = getT(lang)

  // Gentle auto-cycle between Villa 01 & Villa 02 hero shots every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [])

  const featuredReviews = reviews.slice(0, 3)
  const guestSelfies = galleryPhotos.filter((p) => p.category === 'Guest Selfies & Moments').slice(0, 4)
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0'

  return (
    <div className="nature-paper-bg overflow-x-clip">
      {/* CINEMATIC MANGO-NATURE HERO */}
      <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0E2312] pt-24 pb-10 sm:pt-28 sm:pb-14 lg:pb-16">
        {HERO_SLIDES.map((s, i) => (
          <div
            key={s.src}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
              i === slideIdx ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={s.src}
              alt={s.title}
              className="animate-ken-burns h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1D0F] via-[#0B1D0F]/45 to-[#0B1D0F]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B1D0F]/85 via-[#0B1D0F]/30 to-transparent" />
          </div>
        ))}

        {/* Soft Mango Golden Sunbeam Glow */}
        <div className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[420px] rounded-full bg-[#F0B43C]/20 blur-3xl" />

        <div className="fluid-container relative z-10">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F0B43C]/45 bg-[#13311A]/80 px-4 py-1.5 text-xs font-medium text-[#F0B43C] backdrop-blur-md">
                <Leaf className="h-3.5 w-3.5" />
                <span className="font-sinhala">
                  {RESORT_CONFIG.sinhalaName} — {RESORT_CONFIG.sinhalaTagline}
                </span>
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.99] font-medium tracking-tight text-[#F8F5EC] sm:mt-5">
                {lang === 'si' ? (
                  <span className="font-sinhala leading-tight">
                    අඹ සෙවණේ නිදහස් <span className="text-[#F0B43C]">නිවාඩුවක්.</span>
                  </span>
                ) : (
                  <>
                    Breathe Easy Beneath the{' '}
                    <span className="italic text-[#F0B43C]">Mango Canopy.</span>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F8F5EC]/85 sm:text-lg">
                {t.home.heroSub}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link
                  to="/villas"
                  className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#F0B43C] px-7 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#13311A] shadow-[0_12px_32px_rgba(240,180,60,0.3)] transition hover:bg-[#f7c862] active:scale-[0.98] sm:w-auto"
                >
                  <CalendarDays className="h-4 w-4" />
                  {t.home.ctaCalendar}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F8F5EC]/35 bg-[#13311A]/65 px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#F8F5EC] backdrop-blur-md transition hover:bg-[#F8F5EC] hover:text-[#13311A] sm:w-auto"
                >
                  {t.home.ctaQuickBook}
                </button>
              </div>
            </motion.div>

            {/* Interactive Glass Villa Switcher Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15 }}
              className="lg:col-span-4"
            >
              <div className="rounded-3xl border border-[#F8F5EC]/20 bg-[#112B17]/75 p-6 text-[#F8F5EC] shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F0B43C]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#F0B43C]" />
                    Now Previewing
                  </span>
                  <span className="text-xs font-bold text-[#F0B43C]">
                    {HERO_SLIDES[slideIdx].rate}
                  </span>
                </div>
                <p className="mt-2 font-display text-2xl font-medium">
                  {HERO_SLIDES[slideIdx].title}
                </p>
                <p className="mt-1 text-xs text-[#F8F5EC]/75">{HERO_SLIDES[slideIdx].sub}</p>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  {HERO_SLIDES.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      className={`cursor-pointer rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                        i === slideIdx
                          ? 'bg-[#F8F5EC] text-[#13311A] shadow-sm'
                          : 'border border-[#F8F5EC]/20 text-[#F8F5EC]/80 hover:bg-[#F8F5EC]/10'
                      }`}
                    >
                      {i === 0 ? 'Villa 01 • 15k' : 'Villa 02 • 8k'}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL MARQUEE RIBBON */}
      <div className="overflow-hidden border-y border-[#DCE3D6] bg-[#13311A] py-3.5 text-[#F8F5EC]">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.22em]">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-10">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#F0B43C]" />
            </span>
          ))}
        </div>
      </div>

      {/* NATURE & MANGO GROUNDS BENTO SECTION */}
      <section className="fluid-container py-16 sm:py-24 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#D9921E]">
              <Trees className="h-4 w-4 text-[#2E6B38]" />
              {t.home.sanctuaryBadge}
            </span>
            <h2 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#13311A] sm:text-5xl">
              {t.home.sanctuaryTitle}
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#13311A] underline decoration-[#D9921E] decoration-2 underline-offset-8 transition hover:text-[#2E6B38]"
          >
            {t.home.exploreGallery}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Large Nature Feature Card */}
          <div className="group relative min-w-0 overflow-hidden rounded-3xl border border-[#DCE3D6] bg-[#13311A] shadow-sm lg:col-span-7">
            <img
              src={assetUrl('/images/villa1/balcony/v1-bal-10.jpeg')}
              alt="Lush mango trees and coconut palm lawn at Aba Sewana"
              className="editorial-photo aspect-[16/10] h-full w-full object-cover group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D2111]/88 via-[#0D2111]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-[#F8F5EC] sm:p-8">
              <span className="rounded-full bg-[#F0B43C] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#13311A]">
                {t.home.bentoGardenBadge}
              </span>
              <h3 className="mt-3 font-display text-3xl font-medium sm:text-4xl">
                {t.home.bentoGardenTitle}
              </h3>
              <p className="mt-1.5 max-w-lg text-sm text-[#F8F5EC]/80">
                {t.home.bentoGardenDesc}
              </p>
            </div>
          </div>

          {/* Right Stacked Bento */}
          <div className="grid min-w-0 gap-5 lg:col-span-5">
            <div className="group relative overflow-hidden rounded-3xl border border-[#DCE3D6] bg-[#13311A] shadow-sm">
              <img
                src={assetUrl('/images/villa2/living-kitchen/v2-lk-7.jpeg')}
                alt="Handcrafted Sri Lankan teakwood lounge"
                className="editorial-photo aspect-[16/9] w-full object-cover group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D2111]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#F8F5EC]">
                <h3 className="font-display text-2xl font-medium">
                  {t.home.bentoKitchenTitle}
                </h3>
                <p className="mt-1 text-xs text-[#F8F5EC]/80">
                  {t.home.bentoKitchenDesc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#DCE3D6] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E6EFE3] text-[#2E6B38]">
                  <AirVent className="h-5 w-5" />
                </div>
                <h4 className="mt-3 font-display text-xl font-semibold text-[#13311A]">
                  {t.home.bentoAcTitle}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5B50]">
                  {t.home.bentoAcDesc}
                </p>
              </div>
              <div className="rounded-3xl border border-[#F0B43C]/40 bg-[#FBF1D9]/85 p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0B43C]/30 text-[#7D4F09]">
                  <Volume2 className="h-5 w-5" />
                </div>
                <h4 className="mt-3 font-display text-xl font-semibold text-[#13311A]">
                  {t.home.bentoSpeakerTitle}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#4E5B50]">
                  {t.home.bentoSpeakerDesc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO VILLAS QUICK TEASER STRIP */}
      <section className="mango-canopy-bg py-20 text-[#F8F5EC] sm:py-24">
        <div className="fluid-container">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#F0B43C]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.home.chooseBadge}
              </span>
              <h2 className="mt-2 font-display text-4xl font-medium sm:text-5xl">
                {t.home.chooseTitle}
              </h2>
            </div>
            <Link
              to="/villas"
              className="inline-flex items-center gap-2 rounded-full bg-[#F0B43C] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#13311A] transition hover:bg-[#f7c862]"
            >
              {t.home.openCalendarSpecs}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {VILLAS.map((v) => (
              <div
                key={v.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F8F5EC]/15 bg-[#0D2111]/80 backdrop-blur-md transition hover:border-[#F0B43C]/45"
              >
                {/* Villa Exterior Image */}
                <div className="relative overflow-hidden">
                  <img
                    src={v.heroImage}
                    alt={v.name}
                    className="editorial-photo aspect-[16/10] w-full object-cover group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2111] via-[#0D2111]/15 to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full bg-[#13311A]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F0B43C] backdrop-blur-sm">
                    Villa {v.number} • Max {v.maxGuests} Guests
                  </span>
                  <div className="absolute right-4 bottom-3 text-right">
                    <span className="font-display text-3xl font-semibold text-[#F0B43C] drop-shadow">
                      {formatLkr(v.fullVillaPriceLkr)}
                    </span>
                    <span className="font-sans text-xs font-normal text-[#F8F5EC]/85">
                      {' '}
                      {t.perNight}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-7 pt-5">
                  <div>
                    <h3 className="font-display text-3xl font-medium">{v.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F8F5EC]/75">{v.tagline}</p>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs text-[#F8F5EC]/85">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F5EC]/15 bg-[#F8F5EC]/5 px-3.5 py-1.5">
                        <UtensilsCrossed className="h-3.5 w-3.5 text-[#F0B43C]" />
                        {v.kitchenAmenities.slice(0, 3).join(' • ')}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F5EC]/15 bg-[#F8F5EC]/5 px-3.5 py-1.5">
                        <Car className="h-3.5 w-3.5 text-[#F0B43C]" />
                        {t.home.roomsFromLabel}{' '}
                        {formatLkr(Math.min(...v.roomOptions.map((r) => r.priceLkr)))}
                      </span>
                    </div>
                  </div>

                  <div className="mt-7 flex items-center gap-3 border-t border-[#F8F5EC]/15 pt-5">
                    <Link
                      to="/villas"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#F8F5EC]/25 py-3 text-xs font-semibold uppercase tracking-wider text-[#F8F5EC] transition hover:bg-[#F8F5EC]/10"
                    >
                      {t.home.seeRoomsDates}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onOpenBooking(v.roomOptions[0].id)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F8F5EC] py-3 text-xs font-bold uppercase tracking-wider text-[#13311A] transition hover:bg-[#F0B43C]"
                    >
                      {t.home.bookVilla} {v.number}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUEST SELFIES & STORIES SOCIAL WALL */}
      <section className="fluid-container py-16 sm:py-24 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#D9921E]">
              <Star className="h-3.5 w-3.5 fill-[#D9921E] text-[#D9921E]" />
              {avgRating} / 5.0 {t.home.guestRatingLabel} ({reviews.length} {t.home.reviewsWord})
            </span>
            <h2 className="mt-2 font-display text-4xl font-medium text-[#13311A] sm:text-5xl">
              {t.home.smilesTitle}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 rounded-full border border-[#DCE3D6] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#13311A] transition hover:border-[#13311A]"
            >
              <Camera className="h-3.5 w-3.5 text-[#2E6B38]" />
              {t.home.addSelfie}
            </Link>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 rounded-full bg-[#13311A] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F8F5EC] transition hover:bg-[#1D4A27]"
            >
              {t.home.writeReview}
              <ArrowUpRight className="h-4 w-4 text-[#F0B43C]" />
            </Link>
          </div>
        </div>

        {/* Polaroid-style Guest Selfies Row */}
        {guestSelfies.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {guestSelfies.map((photo, idx) => (
              <Link
                to="/gallery"
                key={photo.id}
                className={`group rounded-2xl border border-[#DCE3D6] bg-white p-2.5 shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  idx % 2 === 0 ? '-rotate-1 hover:rotate-0' : 'rotate-1 hover:rotate-0'
                }`}
              >
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2.5 truncate text-xs font-semibold text-[#13311A]">
                  {photo.uploadedBy}
                </p>
                <p className="truncate text-[11px] text-[#4E5B50]">{photo.title}</p>
              </Link>
            ))}
          </div>
        )}

        {/* Featured Reviews */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredReviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col justify-between rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#D9921E]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-[#DCE3D6]" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-[#13311A]">
                  {rev.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5B50]">{rev.comment}</p>
              </div>
              <div className="mt-6 border-t border-[#DCE3D6] pt-4 text-xs">
                <p className="font-semibold text-[#13311A]">{rev.guestName}</p>
                <p className="text-[#4E5B50]">
                  {rev.location} • Stayed in {rev.villaStayed}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LOCATION & GOOGLE MAPS DIRECTIONS */}
      <section className="border-t border-[#DCE3D6] bg-white py-20 sm:py-24">
        <div className="fluid-container">
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-3xl border border-[#DCE3D6] bg-[#F8F5EC] p-6 sm:p-8 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#D9921E]">
                  <MapPin className="h-4 w-4 text-[#2E6B38]" />
                  {lang === 'si' ? 'පිහිටීම සහ ගමන් මාර්ගය' : 'Location & Directions'}
                </span>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#13311A] sm:text-4xl">
                  {lang === 'si'
                    ? 'අනුරාධපුර ගල්කුලම අඹ සෙවණ වෙත පහසුවෙන් පිවිසෙන්න.'
                    : 'Find Aba Sewana in Galkulama, Anuradhapura.'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4E5B50]">
                  {lang === 'si'
                    ? 'අනුරාධපුර පූජා නගරයට පහසුවෙන් ළඟා විය හැකි නිස්කලංක පරිසරයක, වෑන් සහ බස් රථ සඳහා පුළුල් පිවිසුම් මාර්ගය සහිතව පිහිටා ඇත.'
                    : 'Peacefully tucked in Galkulama (50036) with easy road access for cars, family vans, and pilgrimage coaches—just a smooth drive from Anuradhapura Sacred City.'}
                </p>

                <div className="mt-6 rounded-2xl border border-[#DCE3D6] bg-white p-4 text-sm text-[#13311A]">
                  <p className="font-semibold">AMBA Sewana Family Resort — අඹ සෙවන</p>
                  <p className="mt-1 text-xs text-[#4E5B50]">{settings.locationAddress}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#13311A] px-5 py-3 text-sm font-semibold text-[#F8F5EC] transition hover:bg-[#1E4A28]"
                >
                  <Navigation className="h-4 w-4 text-[#F0B43C]" />
                  {lang === 'si' ? 'Google Maps විවෘත කරන්න' : 'Open in Google Maps'}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCE3D6] bg-white px-5 py-3 text-sm font-semibold text-[#13311A] transition hover:border-[#13311A]"
                >
                  {lang === 'si' ? 'මාර්ග විස්තර අසන්න' : 'Ask Directions on WhatsApp'}
                </a>
              </div>
            </div>

            <div className="min-h-[320px] overflow-hidden rounded-3xl border border-[#DCE3D6] bg-[#E6EFE3] shadow-xs sm:min-h-[380px] lg:col-span-7">
              <iframe
                title="AMBA Sewana Family Resort — Google Maps Location"
                src={buildGoogleMapsEmbedUrl(settings)}
                loading="lazy"
                className="h-full min-h-[320px] w-full border-0 sm:min-h-[380px]"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* ANURADHAPURA SEO / AEO / GEO QUICK FACTS & FAQ */}
      <AnuradhapuraFaqSection />
    </div>
  )
}
