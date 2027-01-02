import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { ALL_BOOKABLE_OPTIONS, RESORT_CONFIG } from '../data/resortData'
import { assetUrl } from '../utils/assetUrl'

export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'blocked'

export interface ExtraChargeItem {
  label: string
  amount: number
}

export interface BookingRecord {
  id: string
  invoiceNo: string
  optionId: string
  optionName: string
  villaId: 'villa1' | 'villa2' | 'both'
  guestName: string
  guestPhone: string
  checkIn: string // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD
  guests: number
  extraMattresses: number
  ratePerNight: number
  extraCharges: ExtraChargeItem[]
  discount: number
  advancePaid: number
  status: BookingStatus
  notes?: string
  createdAt: string
}

export type GalleryCategory =
  | 'Villa 01 • Exterior'
  | 'Villa 01 • Balcony Room'
  | 'Villa 01 • Without Balcony'
  | 'Villa 01 • Washroom & Stairs'
  | 'Villa 02 • Exterior'
  | 'Villa 02 • Room 01'
  | 'Villa 02 • Room 02'
  | 'Villa 02 • Living & Kitchen'
  | 'Villa 02 • Washroom'
  | 'Guest Selfies & Moments'

export interface GalleryPhoto {
  id: string
  src: string
  title: string
  category: GalleryCategory
  uploadedBy: string
  isGuestUpload?: boolean
  createdAt: string
}

export interface GuestReview {
  id: string
  guestName: string
  location: string
  villaStayed: 'Villa 01' | 'Villa 02' | 'Both Villas'
  rating: number
  title: string
  comment: string
  photo?: string
  date: string
  ownerReply?: string
  featured?: boolean
}

export interface ResortSettings {
  whatsappNumber: string
  phoneDisplay: string
  email: string
  locationName: string
  locationAddress: string
  latitude: number
  longitude: number
  googleMapsFtid: string
  googleMapsUrl: string
  googleMapsEmbedUrl: string
}

const STORAGE_KEYS = {
  bookings: 'abasewana_bookings_v2',
  gallery: 'abasewana_gallery_v9',
  reviews: 'abasewana_reviews_v2',
  settings: 'abasewana_settings_v2',
}

const SEED_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-101',
    invoiceNo: 'AS-2026-1001',
    optionId: 'villa1-full',
    optionName: 'Villa 01 — Full Villa',
    villaId: 'villa1',
    guestName: 'Nimal & Family (Kandy)',
    guestPhone: '94771234567',
    checkIn: '2026-12-28',
    checkOut: '2026-12-30',
    guests: 12,
    extraMattresses: 2,
    ratePerNight: 15000,
    extraCharges: [],
    discount: 0,
    advancePaid: 10000,
    status: 'confirmed',
    notes: 'Arriving with 2 vans around 2 PM. Requested extra mattresses.',
    createdAt: '2026-12-20T10:00:00Z',
  },
  {
    id: 'bk-102',
    invoiceNo: 'AS-2026-1002',
    optionId: 'villa2-full',
    optionName: 'Villa 02 — Full Villa',
    villaId: 'villa2',
    guestName: 'Dilshan Perera Group',
    guestPhone: '94719876543',
    checkIn: '2026-12-31',
    checkOut: '2027-01-02',
    guests: 8,
    extraMattresses: 0,
    ratePerNight: 8000,
    extraCharges: [],
    discount: 0,
    advancePaid: 5000,
    status: 'confirmed',
    notes: 'New Year family getaway.',
    createdAt: '2026-12-22T14:30:00Z',
  },
  {
    id: 'bk-103',
    invoiceNo: 'AS-2026-1003',
    optionId: 'both-villas',
    optionName: 'Complete Resort — Both Villas (01 & 02)',
    villaId: 'both',
    guestName: 'Samanthi & Friends Reunion',
    guestPhone: '94765554321',
    checkIn: '2027-01-08',
    checkOut: '2027-01-10',
    guests: 22,
    extraMattresses: 3,
    ratePerNight: 23000,
    extraCharges: [],
    discount: 2000,
    advancePaid: 15000,
    status: 'confirmed',
    notes: 'Full compound buyout for family reunion.',
    createdAt: '2026-12-24T09:15:00Z',
  },
]

// Strictly organized by exact asset folders + Guest Selfies & Moments
const SEED_GALLERY: GalleryPhoto[] = [
  // Villa 01 • Exterior
  {
    id: 'gal-v1-ext-1',
    src: '/images/enhanced/villa1-exterior-hero.jpg',
    title: 'Villa 01 — Golden Hour Mango Canopy Facade',
    category: 'Villa 01 • Exterior',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-ext-2',
    src: '/images/villa1/exterior/v1-ext-2.jpeg',
    title: 'Villa 01 & Compound Shaded by Mango Trees',
    category: 'Villa 01 • Exterior',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 01 • Balcony Room
  {
    id: 'gal-v1-bal-1',
    src: '/images/villa1/balcony/v1-bal-1.jpeg',
    title: 'Balcony Room — Vaulted Teak Ceiling & 2 Triple Beds',
    category: 'Villa 01 • Balcony Room',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-bal-2',
    src: '/images/villa1/balcony/v1-bal-7.jpeg',
    title: 'Balcony Room — Dual Triple-Bed Layout & AC',
    category: 'Villa 01 • Balcony Room',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-bal-3',
    src: '/images/villa1/balcony/v1-bal-10.jpeg',
    title: 'Private Balcony View Over Palm & Mango Lawn',
    category: 'Villa 01 • Balcony Room',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-bal-4',
    src: '/images/villa1/balcony/v1-bal-4.jpeg',
    title: 'Balcony Room — Sunlit Olive Drapes',
    category: 'Villa 01 • Balcony Room',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 01 • Without Balcony
  {
    id: 'gal-v1-std-1',
    src: '/images/villa1/standard/v1-std-4.jpeg',
    title: 'Without Balcony Room — 2 Triple Beds & AC',
    category: 'Villa 01 • Without Balcony',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-std-2',
    src: '/images/villa1/standard/v1-std-2.jpeg',
    title: 'Without Balcony Room — Cozy Timber Finish',
    category: 'Villa 01 • Without Balcony',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-std-3',
    src: '/images/villa1/standard/v1-std-6.jpeg',
    title: 'Without Balcony Room — Quiet Interior Aspect',
    category: 'Villa 01 • Without Balcony',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 01 • Washroom & Stairs
  {
    id: 'gal-v1-bath-1',
    src: '/images/villa1/washroom/v1-bath-3.jpeg',
    title: 'Villa 01 — Hot Water Rain Shower Washroom',
    category: 'Villa 01 • Washroom & Stairs',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v1-stair-1',
    src: '/images/villa1/stairs/v1-stair-4.jpeg',
    title: 'Villa 01 — Solid Teakwood Interior Staircase',
    category: 'Villa 01 • Washroom & Stairs',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 02 • Exterior
  {
    id: 'gal-v2-ext-1',
    src: '/images/enhanced/villa2-exterior-hero.jpg',
    title: 'Villa 02 — Garden Cottage Golden Hour Facade',
    category: 'Villa 02 • Exterior',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v2-ext-2',
    src: '/images/villa2/exterior/v2-ext-1.jpeg',
    title: 'Villa 02 — Shaded Front Porch & Lawn',
    category: 'Villa 02 • Exterior',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 02 • Room 01
  {
    id: 'gal-v2-r1-1',
    src: '/images/villa2/room1/v2-r1-1.jpeg',
    title: 'Villa 02 Room 01 — AC Double & Single Bed',
    category: 'Villa 02 • Room 01',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v2-r1-2',
    src: '/images/villa2/room1/v2-r1-2.jpeg',
    title: 'Villa 02 Room 01 — Warm Olive Curtains',
    category: 'Villa 02 • Room 01',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 02 • Room 02
  {
    id: 'gal-v2-r2-1',
    src: '/images/villa2/room2/v2-r2-3.jpeg',
    title: 'Villa 02 Room 02 — Teak Mirror & AC Bedroom',
    category: 'Villa 02 • Room 02',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v2-r2-2',
    src: '/images/villa2/room2/v2-r2-1.jpeg',
    title: 'Villa 02 Room 02 — Peaceful Family Comfort',
    category: 'Villa 02 • Room 02',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 02 • Living & Kitchen
  {
    id: 'gal-v2-lk-1',
    src: '/images/villa2/living-kitchen/v2-lk-7.jpeg',
    title: 'Villa 02 — Handcrafted Teakwood Living Lounge',
    category: 'Villa 02 • Living & Kitchen',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  {
    id: 'gal-v2-lk-2',
    src: '/images/villa2/living-kitchen/v2-lk-6.jpeg',
    title: 'Villa 02 — Gas Cooker & Washing Machine Area',
    category: 'Villa 02 • Living & Kitchen',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Villa 02 • Washroom
  {
    id: 'gal-v2-bath-1',
    src: '/images/villa2/washroom/v2-bath-2.jpeg',
    title: 'Villa 02 — Modern Washroom with Hot Water Heater',
    category: 'Villa 02 • Washroom',
    uploadedBy: 'Aba Sewana',
    createdAt: '2026-12-26',
  },
  // Guest Selfies & Moments — Taken Right at Aba Sewana Villas
  {
    id: 'gal-guest-1',
    src: '/images/guest/guest-villa1-friends.jpg',
    title: 'Friends Reunion Selfie in Front of Villa 01',
    category: 'Guest Selfies & Moments',
    uploadedBy: 'Samanthi & Friends',
    isGuestUpload: true,
    createdAt: '2026-12-18',
  },
  {
    id: 'gal-guest-2',
    src: '/images/guest/guest-villa2-family.jpg',
    title: 'Family Smiles on the Lawn Outside Villa 02',
    category: 'Guest Selfies & Moments',
    uploadedBy: 'Nimal & Family',
    isGuestUpload: true,
    createdAt: '2026-12-12',
  },
  {
    id: 'gal-guest-3',
    src: '/images/guest/guest-villa2-lounge.jpg',
    title: 'Afternoon Ceylon Tea & Laughs in the Teak Lounge',
    category: 'Guest Selfies & Moments',
    uploadedBy: 'Dilshan Group',
    isGuestUpload: true,
    createdAt: '2026-12-05',
  },
  {
    id: 'gal-guest-4',
    src: '/images/guest/guest-villa1-balcony.jpg',
    title: 'Morning Tea Selfie on the Villa 01 Balcony',
    category: 'Guest Selfies & Moments',
    uploadedBy: 'Amaya & Kavinda',
    isGuestUpload: true,
    createdAt: '2026-11-28',
  },
]

const SEED_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    guestName: 'Tharindu Jayasinghe',
    location: 'Colombo, Sri Lanka',
    villaStayed: 'Villa 01',
    rating: 5,
    title: 'Unmatched mango-tree shade and space for our 14-person family trip',
    comment:
      'We booked the entire Villa 01 for 14 family members. Having 2 triple beds in each AC room plus extra mattresses, a full kitchen with fridge & rice cooker, hot water, and a sound speaker made the weekend effortless. Parking our two vans was super easy too!',
    date: '2026-12-12',
    featured: true,
    ownerReply: 'Thank you Tharindu! We loved hosting your family under the mango canopy.',
  },
  {
    id: 'rev-2',
    guestName: 'Amaya & Kavinda',
    location: 'Galle, Sri Lanka',
    villaStayed: 'Villa 02',
    rating: 5,
    title: 'Clean, peaceful cottage with washing machine & cozy teak lounge',
    comment:
      'Villa 02 at LKR 8,000 for the whole cottage is incredible value. Both rooms had strong AC, hot water worked great, and having a washing machine during our week-long road trip was a lifesaver.',
    date: '2026-12-04',
    featured: true,
  },
  {
    id: 'rev-3',
    guestName: 'Roshani Fernando',
    location: 'Negombo, Sri Lanka',
    villaStayed: 'Both Villas',
    rating: 5,
    title: 'Booked both villas for our 22-person reunion — felt like a private resort',
    comment:
      'Kids ran around the huge green mango lawn safely all afternoon while we cooked together and played music on the verandah speakers. Super warm hospitality and crystal-clean rooms.',
    date: '2026-11-21',
    featured: true,
  },
  {
    id: 'rev-4',
    guestName: 'Daniel Weber',
    location: 'Munich, Germany',
    villaStayed: 'Villa 01',
    rating: 5,
    title: 'Waking up on the balcony overlooking coconut palms & mango trees',
    comment:
      'We took the Balcony Room in Villa 01 for LKR 8,000. The vaulted teak ceiling, quiet nature surroundings, and spotless bathroom made it our favorite local stay in Sri Lanka.',
    date: '2026-11-10',
  },
]

const DEFAULT_SETTINGS: ResortSettings = {
  whatsappNumber: RESORT_CONFIG.whatsappNumber,
  phoneDisplay: RESORT_CONFIG.phoneDisplay,
  email: RESORT_CONFIG.email,
  locationName: RESORT_CONFIG.locationName,
  locationAddress: RESORT_CONFIG.locationAddress,
  latitude: RESORT_CONFIG.latitude,
  longitude: RESORT_CONFIG.longitude,
  googleMapsFtid: RESORT_CONFIG.googleMapsFtid,
  googleMapsUrl: RESORT_CONFIG.googleMapsUrl,
  googleMapsEmbedUrl: RESORT_CONFIG.googleMapsEmbedUrl,
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1
  const diff = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)
  return diff > 0 ? Math.round(diff) : 1
}

export function calculateBookingTotals(booking: BookingRecord) {
  const nights = calculateNights(booking.checkIn, booking.checkOut)
  const roomSubtotal = booking.ratePerNight * nights
  const extrasTotal = booking.extraCharges.reduce((sum, item) => sum + item.amount, 0)
  const grandTotal = Math.max(0, roomSubtotal + extrasTotal - booking.discount)
  const balanceDue = Math.max(0, grandTotal - booking.advancePaid)
  return { nights, roomSubtotal, extrasTotal, grandTotal, balanceDue }
}

export function generateWhatsAppBillMessage(booking: BookingRecord, settings: ResortSettings): string {
  const { nights, roomSubtotal, extrasTotal, grandTotal, balanceDue } = calculateBookingTotals(booking)
  const fmt = (n: number) => `LKR ${n.toLocaleString('en-LK')}`
  const lines = [
    `🥭 *ABA SEWANA FAMILY RESORT — E-BILL*`,
    `_${RESORT_CONFIG.sinhalaTagline}_`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Invoice No:* ${booking.invoiceNo}`,
    `*Guest:* ${booking.guestName}`,
    `*Stay:* ${booking.optionName}`,
    `*Check-In:* ${booking.checkIn}`,
    `*Check-Out:* ${booking.checkOut} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
    `*Guests:* ${booking.guests}${booking.extraMattresses > 0 ? ` (+${booking.extraMattresses} extra mattress)` : ''}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `• Accommodation: ${fmt(booking.ratePerNight)} × ${nights} = ${fmt(roomSubtotal)}`,
    ...booking.extraCharges.map((c) => `• ${c.label}: ${fmt(c.amount)}`),
    booking.discount > 0 ? `• Discount: -${fmt(booking.discount)}` : null,
    extrasTotal > 0 ? `• Extras Subtotal: ${fmt(extrasTotal)}` : null,
    `*Total Amount:* ${fmt(grandTotal)}`,
    booking.advancePaid > 0 ? `*Advance Paid:* ${fmt(booking.advancePaid)}` : null,
    `*Balance Due:* ${fmt(balanceDue)}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📍 ${settings.locationName}`,
    `🗺️ ${settings.googleMapsUrl}`,
    `📞 ${settings.phoneDisplay}`,
    `Thank you for choosing Aba Sewana Family Resort!`,
  ].filter(Boolean)

  return lines.join('\n')
}

export type SiteLang = 'en' | 'si'
export type SiteTheme = 'day' | 'evening'

interface ResortContextValue {
  lang: SiteLang
  theme: SiteTheme
  toggleLang: () => void
  toggleTheme: () => void
  bookings: BookingRecord[]
  galleryPhotos: GalleryPhoto[]
  reviews: GuestReview[]
  settings: ResortSettings
  addBooking: (input: Omit<BookingRecord, 'id' | 'invoiceNo' | 'createdAt'>) => BookingRecord
  updateBooking: (id: string, patch: Partial<BookingRecord>) => void
  deleteBooking: (id: string) => void
  isDateBookedFor: (dateStr: string, villaFilter: 'all' | 'villa1' | 'villa2') => {
    villa1Booked: boolean
    villa2Booked: boolean
    hasPending: boolean
  }
  addGalleryPhoto: (photo: Omit<GalleryPhoto, 'id' | 'createdAt'>) => void
  deleteGalleryPhoto: (id: string) => void
  addReview: (review: Omit<GuestReview, 'id' | 'date'>) => void
  deleteReview: (id: string) => void
  replyToReview: (id: string, reply: string) => void
  updateSettings: (patch: Partial<ResortSettings>) => void
}

const ResortContext = createContext<ResortContextValue | null>(null)

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function ResortProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<SiteLang>(() => {
    try {
      const saved = localStorage.getItem('abasewana_lang')
      return saved === 'si' ? 'si' : 'en'
    } catch {
      return 'en'
    }
  })
  const [theme, setTheme] = useState<SiteTheme>('day')
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.bookings, SEED_BOOKINGS),
  )
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(() =>
    loadFromStorage(STORAGE_KEYS.gallery, SEED_GALLERY).map((item) => ({
      ...item,
      src: assetUrl(item.src),
    })),
  )
  const [reviews, setReviews] = useState<GuestReview[]>(() =>
    loadFromStorage(STORAGE_KEYS.reviews, SEED_REVIEWS),
  )
  const [settings, setSettings] = useState<ResortSettings>(() => {
    const stored = loadFromStorage<Partial<ResortSettings> & { adminPin?: string }>(
      STORAGE_KEYS.settings,
      DEFAULT_SETTINGS,
    )
    const { adminPin: _legacyPin, ...cleanStored } = stored
    const needsMapUpgrade =
      !cleanStored.googleMapsUrl ||
      cleanStored.googleMapsUrl === 'https://maps.google.com/?q=Anuradhapura,Sri+Lanka'
    const needsEmbedUpgrade =
      !cleanStored.googleMapsEmbedUrl ||
      cleanStored.googleMapsEmbedUrl.includes('origin=mfe')
    const needsAddressUpgrade =
      !cleanStored.locationAddress ||
      cleanStored.locationAddress === 'Anuradhapura, North Central Province, Sri Lanka'
    const needsNameUpgrade =
      !cleanStored.locationName ||
      cleanStored.locationName === 'Aba Sewana Family Resort, Anuradhapura, Sri Lanka' ||
      cleanStored.locationName === 'Aba Sewana Family Resort, Galkulama, Anuradhapura, Sri Lanka'
    return {
      ...DEFAULT_SETTINGS,
      ...cleanStored,
      googleMapsUrl: needsMapUpgrade ? DEFAULT_SETTINGS.googleMapsUrl : cleanStored.googleMapsUrl!,
      googleMapsEmbedUrl: needsEmbedUpgrade
        ? DEFAULT_SETTINGS.googleMapsEmbedUrl
        : cleanStored.googleMapsEmbedUrl!,
      locationAddress: needsAddressUpgrade
        ? DEFAULT_SETTINGS.locationAddress
        : cleanStored.locationAddress!,
      locationName: needsNameUpgrade ? DEFAULT_SETTINGS.locationName : cleanStored.locationName!,
      latitude:
        typeof cleanStored.latitude === 'number' && !Number.isNaN(cleanStored.latitude)
          ? cleanStored.latitude
          : DEFAULT_SETTINGS.latitude,
      longitude:
        typeof cleanStored.longitude === 'number' && !Number.isNaN(cleanStored.longitude)
          ? cleanStored.longitude
          : DEFAULT_SETTINGS.longitude,
      googleMapsFtid: cleanStored.googleMapsFtid || DEFAULT_SETTINGS.googleMapsFtid,
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings))
    } catch {
      // ignore quota
    }
  }, [bookings])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.gallery, JSON.stringify(galleryPhotos))
    } catch {
      // ignore quota
    }
  }, [galleryPhotos])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews))
    } catch {
      // ignore quota
    }
  }, [reviews])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings))
    } catch {
      // ignore quota
    }
  }, [settings])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    try {
      localStorage.setItem('abasewana_lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  const toggleLang = () => setLang((l) => (l === 'en' ? 'si' : 'en'))
  const toggleTheme = () => setTheme((t) => (t === 'day' ? 'evening' : 'day'))

  const addBooking = (input: Omit<BookingRecord, 'id' | 'invoiceNo' | 'createdAt'>): BookingRecord => {
    const nextNum = 1001 + bookings.length
    const opt = ALL_BOOKABLE_OPTIONS.find((o) => o.id === input.optionId)
    const created: BookingRecord = {
      ...input,
      optionName: input.optionName || opt?.name || 'Custom Stay',
      id: `bk-${Date.now()}`,
      invoiceNo: `AS-${new Date().getFullYear()}-${nextNum}`,
      createdAt: new Date().toISOString(),
    }
    setBookings((prev) => [created, ...prev])
    return created
  }

  const updateBooking = (id: string, patch: Partial<BookingRecord>) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  const deleteBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }

  const isDateBookedFor = (dateStr: string, _villaFilter: 'all' | 'villa1' | 'villa2') => {
    let villa1Booked = false
    let villa2Booked = false
    let hasPending = false

    for (const b of bookings) {
      if (b.status === 'cancelled') continue
      if (dateStr >= b.checkIn && dateStr < b.checkOut) {
        if (b.status === 'pending') {
          hasPending = true
          continue
        }
        if (b.villaId === 'villa1' || b.villaId === 'both') villa1Booked = true
        if (b.villaId === 'villa2' || b.villaId === 'both') villa2Booked = true
      }
    }

    return { villa1Booked, villa2Booked, hasPending }
  }

  const addGalleryPhoto = (photo: Omit<GalleryPhoto, 'id' | 'createdAt'>) => {
    const item: GalleryPhoto = {
      ...photo,
      id: `gal-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setGalleryPhotos((prev) => [item, ...prev])
  }

  const deleteGalleryPhoto = (id: string) => {
    setGalleryPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const addReview = (review: Omit<GuestReview, 'id' | 'date'>) => {
    const item: GuestReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    }
    setReviews((prev) => [item, ...prev])
  }

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id))
  }

  const replyToReview = (id: string, reply: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, ownerReply: reply } : r)))
  }

  const updateSettings = (patch: Partial<ResortSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  return (
    <ResortContext.Provider
      value={{
        lang,
        theme,
        toggleLang,
        toggleTheme,
        bookings,
        galleryPhotos,
        reviews,
        settings,
        addBooking,
        updateBooking,
        deleteBooking,
        isDateBookedFor,
        addGalleryPhoto,
        deleteGalleryPhoto,
        addReview,
        deleteReview,
        replyToReview,
        updateSettings,
      }}
    >
      {children}
    </ResortContext.Provider>
  )
}

export function useResort() {
  const ctx = useContext(ResortContext)
  if (!ctx) throw new Error('useResort must be used inside ResortProvider')
  return ctx
}

// Utility to compress uploaded images to Data URLs so guest & admin uploads work smoothly in browser storage
export function compressImageFile(file: File, maxWidth = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(reader.result as string)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
