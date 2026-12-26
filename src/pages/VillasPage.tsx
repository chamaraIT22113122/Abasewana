import { useState } from 'react'
import {
  AirVent,
  ArrowUpRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Flame,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react'
import { motion } from 'motion/react'
import { ALL_BOOKABLE_OPTIONS, VILLAS, formatLkr, type RoomOption } from '../data/resortData'
import { getT } from '../data/translations'
import { useResort } from '../context/ResortContext'
import { assetUrl } from '../utils/assetUrl'
import { AvailabilityCalendar } from '../components/AvailabilityCalendar'
import { LightboxModal } from '../components/GallerySection'

interface VillasPageProps {
  onBookOption: (optionId: string, checkIn?: string, checkOut?: string) => void
}

export function VillasPage({ onBookOption }: VillasPageProps) {
  const { lang } = useResort()
  const t = getT(lang)
  const [viewMode, setViewMode] = useState<'villas' | 'rooms'>('villas')
  const [activePhotoIdx, setActivePhotoIdx] = useState<Record<'villa1' | 'villa2', number>>({
    villa1: 0,
    villa2: 0,
  })
  const [lightbox, setLightbox] = useState<{ images: string[]; title: string; index: number } | null>(
    null,
  )

  const buyoutOption = ALL_BOOKABLE_OPTIONS.find((o) => o.id === 'both-villas')!

  // Default image (index 0) is always the real color-enhanced outside exterior shot, followed by ALL real photos for each villa
  const villaShowcasePhotos: Record<'villa1' | 'villa2', string[]> = {
    villa1: [
      '/images/enhanced/villa1-exterior-hero.jpg',
      '/images/villa1/exterior/v1-ext-2.jpeg',
      '/images/villa1/balcony/v1-bal-1.jpeg',
      '/images/villa1/balcony/v1-bal-2.jpeg',
      '/images/villa1/balcony/v1-bal-4.jpeg',
      '/images/villa1/balcony/v1-bal-7.jpeg',
      '/images/villa1/balcony/v1-bal-8.jpeg',
      '/images/villa1/balcony/v1-bal-10.jpeg',
      '/images/villa1/balcony/v1-bal-11.jpeg',
      '/images/villa1/standard/v1-std-2.jpeg',
      '/images/villa1/standard/v1-std-4.jpeg',
      '/images/villa1/standard/v1-std-6.jpeg',
      '/images/villa1/standard/v1-std-8.jpeg',
      '/images/villa1/washroom/v1-bath-1.jpeg',
      '/images/villa1/washroom/v1-bath-3.jpeg',
      '/images/villa1/stairs/v1-stair-2.jpeg',
      '/images/villa1/stairs/v1-stair-4.jpeg',
    ].map(assetUrl),
    villa2: [
      '/images/enhanced/villa2-exterior-hero.jpg',
      '/images/villa2/exterior/v2-ext-1.jpeg',
      '/images/villa2/room1/v2-r1-1.jpeg',
      '/images/villa2/room1/v2-r1-2.jpeg',
      '/images/villa2/room1/v2-r1-3.jpeg',
      '/images/villa2/room2/v2-r2-1.jpeg',
      '/images/villa2/room2/v2-r2-3.jpeg',
      '/images/villa2/room2/v2-r2-5.jpeg',
      '/images/villa2/room2/v2-r2-6.jpeg',
      '/images/villa2/living-kitchen/v2-lk-2.jpeg',
      '/images/villa2/living-kitchen/v2-lk-4.jpeg',
      '/images/villa2/living-kitchen/v2-lk-6.jpeg',
      '/images/villa2/living-kitchen/v2-lk-7.jpeg',
      '/images/villa2/washroom/v2-bath-1.jpeg',
      '/images/villa2/washroom/v2-bath-2.jpeg',
    ].map(assetUrl),
  }

  return (
    <div className="nature-paper-bg pt-24 pb-24 sm:pt-28">
      <div className="fluid-container">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
        >
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#D9921E]">
            {t.villas.badge}
          </span>
          <h1 className="mt-2 font-display text-[clamp(2.25rem,5vw,4rem)] font-medium tracking-tight text-[#13311A]">
            {t.villas.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4E5B50]">
            {t.villas.subtitle}
          </p>
        </motion.div>

        {/* LIVE AVAILABILITY CALENDAR */}
        <div className="mt-10">
          <AvailabilityCalendar
            onSelectRange={(ci, co, filter) => {
              const targetOpt = filter === 'villa2' ? 'villa2-full' : 'villa1-full'
              onBookOption(targetOpt, ci, co)
            }}
          />
        </div>

        {/* Mode Toggle with Animated Sliding Pill */}
        <div className="mt-16 flex flex-col justify-between gap-4 border-b border-[#DCE3D6] pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#13311A] sm:text-4xl">
              {t.villas.compareTitle}
            </h2>
            <p className="mt-1 text-sm text-[#4E5B50]">
              {t.villas.compareSub}
            </p>
          </div>
          <div className="relative inline-flex self-start rounded-full border border-[#DCE3D6] bg-white p-1 shadow-xs">
            {(
              [
                ['villas', t.villas.tabFullVillas],
                ['rooms', t.villas.tabIndividualRooms],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`relative z-10 cursor-pointer rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                  viewMode === mode ? 'text-[#F8F5EC]' : 'text-[#4E5B50] hover:text-[#13311A]'
                }`}
              >
                {viewMode === mode && (
                  <motion.span
                    layoutId="villa-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#13311A]"
                  />
                )}
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* FULL VILLAS VIEW */}
        {viewMode === 'villas' ? (
          <div className="mt-12 space-y-14">
            {VILLAS.map((villa, idx) => {
              const photos = villaShowcasePhotos[villa.id]
              const currentIdx = activePhotoIdx[villa.id] ?? 0
              const fullOpt = villa.roomOptions[0]
              const individualOpts = villa.roomOptions.slice(1)

              return (
                <article
                  key={villa.id}
                  className="grid w-full max-w-full items-start gap-6 overflow-hidden rounded-3xl border border-[#DCE3D6] bg-white p-4 shadow-[0_10px_36px_rgba(19,49,26,0.05)] sm:gap-8 sm:p-6 lg:grid-cols-12 lg:p-8"
                >
                  {/* Sticky Split-Screen Visual Column */}
                  <div className={`min-w-0 w-full lg:sticky lg:top-24 lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="group relative w-full overflow-hidden rounded-2xl bg-[#13311A]">
                      <img
                        src={photos[currentIdx]}
                        alt={villa.name}
                        className="editorial-photo aspect-[4/3] w-full object-cover object-center sm:aspect-[16/10]"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#13311A]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F0B43C] backdrop-blur-sm">
                        Villa {villa.number} • Max {villa.maxGuests} Guests
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx((prev) => ({
                            ...prev,
                            [villa.id]: (currentIdx - 1 + photos.length) % photos.length,
                          }))
                        }
                        aria-label="Previous photo"
                        className="absolute top-1/2 left-3 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#13311A]/80 text-[#F8F5EC] backdrop-blur-sm transition hover:bg-[#13311A]"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIdx((prev) => ({
                            ...prev,
                            [villa.id]: (currentIdx + 1) % photos.length,
                          }))
                        }
                        aria-label="Next photo"
                        className="absolute top-1/2 right-3 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#13311A]/80 text-[#F8F5EC] backdrop-blur-sm transition hover:bg-[#13311A]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <span className="absolute bottom-3 left-3 rounded-full bg-[#13311A]/85 px-3 py-1.5 text-[11px] font-semibold text-[#F8F5EC] backdrop-blur-sm">
                        {currentIdx + 1} / {photos.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({ images: photos, title: villa.name, index: currentIdx })
                        }
                        className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F5EC]/95 px-3.5 py-2 text-xs font-semibold text-[#13311A] shadow transition hover:bg-white"
                      >
                        <Expand className="h-3.5 w-3.5" />
                        {t.villas.fullScreen}
                      </button>
                    </div>

                    {/* Scrollable All-Photos Thumbnail Strip */}
                    <div className="no-scrollbar mt-3 flex w-full min-w-0 gap-2 overflow-x-auto pb-1">
                      {photos.map((img, i) => (
                        <button
                          key={img}
                          type="button"
                          onClick={() =>
                            setActivePhotoIdx((prev) => ({ ...prev, [villa.id]: i }))
                          }
                          className={`h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition sm:h-16 sm:w-22 ${
                            i === currentIdx
                              ? 'border-[#D9921E] ring-2 ring-[#D9921E]/30'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img}
                            alt={`${villa.name} photo ${i + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Specs Column */}
                  <div className={`min-w-0 w-full lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <p className="font-sinhala text-xs font-semibold text-[#D9921E]">
                      {villa.sinhalaSubtitle}
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-[#13311A] sm:text-4xl">
                      {villa.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5B50]">
                      {villa.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-[#DCE3D6] py-4">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#4E5B50]">
                          {t.villas.fullVillaRate}
                        </span>
                        <span className="font-display text-4xl font-semibold text-[#13311A]">
                          {formatLkr(villa.fullVillaPriceLkr)}
                        </span>
                        <span className="text-sm text-[#4E5B50]"> {t.perNight}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onBookOption(fullOpt.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#13311A] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F8F5EC] transition hover:bg-[#1D4A27]"
                      >
                        {t.villas.reserveVilla} {villa.number}
                        <ArrowUpRight className="h-4 w-4 text-[#F0B43C]" />
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <div className="flex items-start gap-2 rounded-xl bg-[#F8F5EC] p-3">
                        <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B38]" />
                        <div>
                          <strong className="block text-[#13311A]">Max {villa.maxGuests} Guests</strong>
                          <span className="text-[#4E5B50]">{villa.roomsCount} AC Bedrooms</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-xl bg-[#F8F5EC] p-3">
                        <BedDouble className="mt-0.5 h-4 w-4 shrink-0 text-[#2E6B38]" />
                        <div>
                          <strong className="block text-[#13311A]">Bed Configuration</strong>
                          <span className="text-[#4E5B50]">
                            {villa.id === 'villa1'
                              ? '2 Triple Beds / room'
                              : '1 Double + 1 Single / room'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-xl bg-[#F8F5EC] p-3">
                        <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[#D9921E]" />
                        <div>
                          <strong className="block text-[#13311A]">Kitchen &amp; Appliances</strong>
                          <span className="text-[#4E5B50]">{villa.kitchenAmenities.join(', ')}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-xl bg-[#F8F5EC] p-3">
                        <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D9921E]" />
                        <div>
                          <strong className="block text-[#13311A]">Extras Included</strong>
                          <span className="text-[#4E5B50]">
                            {villa.id === 'villa1'
                              ? 'Sound Speaker + Extra Mattresses'
                              : 'Sound Speaker + Washing Machine'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Individual Room Mini Selector */}
                    <div className="mt-5 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#4E5B50]">
                        Individual Room Options in Villa {villa.number}
                      </span>
                      {individualOpts.map((room) => (
                        <div
                          key={room.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/60 px-4 py-2.5 transition hover:border-[#13311A]/35"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#13311A]">{room.name}</p>
                            <p className="text-xs text-[#4E5B50]">{room.bedsSummary}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-[#13311A]">
                              {formatLkr(room.priceLkr)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onBookOption(room.id)}
                              className="cursor-pointer rounded-full bg-[#13311A] px-3.5 py-1.5 text-[11px] font-semibold text-[#F8F5EC] hover:bg-[#2E6B38]"
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          /* INDIVIDUAL ROOMS VIEW — All 4 Rooms Matched Strictly to Folders */
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {ALL_BOOKABLE_OPTIONS.filter(
              (o) =>
                o.id === 'villa1-balcony' ||
                o.id === 'villa1-standard' ||
                o.id === 'villa2-room1' ||
                o.id === 'villa2-room2',
            ).map((room: RoomOption) => (
              <div
                key={room.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#DCE3D6] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={room.coverImage}
                    alt={room.name}
                    className="editorial-photo aspect-[4/3] w-full object-cover group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#13311A]/90 px-3 py-1 text-[11px] font-semibold text-[#F0B43C]">
                    <AirVent className="h-3 w-3" />
                    AC Room
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({ images: room.gallery, title: room.name, index: 0 })
                    }
                    className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F8F5EC]/95 px-2.5 py-1 text-[10px] font-bold text-[#13311A]"
                  >
                    <Expand className="h-3 w-3" />
                    {room.gallery.length} Photos
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-2xl font-semibold text-[#13311A]">
                    {room.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#4E5B50]">{room.subtitle}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-[#DCE3D6] pt-3.5 text-xs text-[#172118]">
                    {room.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#2E6B38]" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between border-t border-[#DCE3D6] pt-4">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4E5B50]">
                        Per Night
                      </span>
                      <span className="font-display text-2xl font-semibold text-[#13311A]">
                        {formatLkr(room.priceLkr)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookOption(room.id)}
                      className="cursor-pointer rounded-full bg-[#13311A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F8F5EC] hover:bg-[#1D4A27]"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Group Buyout Banner */}
        <div className="mango-canopy-bg mt-16 rounded-3xl p-8 text-[#F8F5EC] shadow-xl sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F0B43C]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.villas.buyoutBadge}
              </span>
              <h3 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                {t.villas.buyoutTitle}
              </h3>
              <p className="mt-2 text-sm text-[#F8F5EC]/80">
                {t.villas.buyoutDesc}
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
              <div className="lg:text-right">
                <span className="font-display text-4xl font-semibold text-[#F0B43C]">
                  {formatLkr(buyoutOption.priceLkr)}
                </span>
                <span className="text-sm text-[#F8F5EC]/75"> {t.perNight}</span>
              </div>
              <button
                type="button"
                onClick={() => onBookOption('both-villas')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#F0B43C] px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#13311A] hover:bg-[#f7c862]"
              >
                {t.villas.buyoutCta}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {lightbox && (
        <LightboxModal
          images={lightbox.images}
          title={lightbox.title}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  )
}
