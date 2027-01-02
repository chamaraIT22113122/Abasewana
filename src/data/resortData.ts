import { assetUrl } from '../utils/assetUrl'

export interface RoomOption {
  id: string
  villaId: 'villa1' | 'villa2' | 'both'
  name: string
  shortLabel: string
  subtitle: string
  priceLkr: number
  unit: string
  maxGuests: number
  bedsSummary: string
  hasBalcony?: boolean
  hasAc: boolean
  highlights: string[]
  coverImage: string
  gallery: string[]
}

export interface VillaData {
  id: 'villa1' | 'villa2'
  number: string
  name: string
  sinhalaSubtitle: string
  tagline: string
  description: string
  fullVillaPriceLkr: number
  maxGuests: number
  roomsCount: number
  bedsOverview: string
  heroImage: string
  secondaryImage: string
  kitchenAmenities: string[]
  keyFeatures: string[]
  extraNote: string
  roomOptions: RoomOption[]
}

export const RESORT_CONFIG = {
  brandName: 'Aba Sewana',
  brandFull: 'Aba Sewana Family Resort',
  sinhalaName: 'අඹ Sewana',
  sinhalaTagline: 'සුව විඳින්න... නැවත එන්න...',
  englishTagline: 'Feel the comfort, return to the shade of mango trees.',
  logo: assetUrl('/images/logo.jpeg'),
  whatsappNumber: '94770000000',
  phoneDisplay: '+94 77 000 0000',
  email: 'stay@abasewana.lk',
  locationName: 'AMBA Sewana Family Resort — අඹ සෙවන, Galkulama, Anuradhapura, Sri Lanka',
  locationAddress: 'Galkulama 50036, Anuradhapura, North Central Province, Sri Lanka',
  latitude: 8.2996462,
  longitude: 80.4799977,
  googleMapsFtid: '0x3afc8bae22226e8f:0x41aac70184331b78',
  googleMapsUrl: 'https://maps.app.goo.gl/KCvhkf1fonxYYKpTA?g_st=ic',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=AMBA+Sewana+Family+Resort+-+%E0%B6%85%E0%B6%B9+%E0%B7%83%E0%B7%99%E0%B7%80%E0%B6%B1,+Galkulama+50036&ftid=0x3afc8bae22226e8f:0x41aac70184331b78&ll=8.2996462,80.4799977&z=16&ie=UTF8&iwloc=B&output=embed',
}

export function buildGoogleMapsEmbedUrl(params: {
  latitude?: number
  longitude?: number
  locationName?: string
  googleMapsFtid?: string
  googleMapsEmbedUrl?: string
}): string {
  if (params.googleMapsEmbedUrl && params.googleMapsEmbedUrl.includes('output=embed')) {
    return params.googleMapsEmbedUrl
  }
  const lat = params.latitude ?? RESORT_CONFIG.latitude
  const lng = params.longitude ?? RESORT_CONFIG.longitude
  const query = params.locationName?.trim() || `${lat},${lng}`
  const ftidPart = params.googleMapsFtid ? `&ftid=${encodeURIComponent(params.googleMapsFtid)}` : ''
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}${ftidPart}&ll=${lat},${lng}&z=16&ie=UTF8&iwloc=B&output=embed`
}

export const VILLAS: VillaData[] = [
  {
    id: 'villa1',
    number: '01',
    name: 'The Mango Canopy Villa',
    sinhalaSubtitle: 'පළමු විලා එක • Two-Story Private Villa',
    tagline: 'Two-story AC sanctuary for large families & groups up to 15 guests',
    description:
      'Set beneath mature mango trees with a wide verandah and upper balcony, Villa 01 combines two spacious vaulted-ceiling AC bedrooms (2 triple beds per room) with a complete kitchen (gas cooker, rice cooker & refrigerator), hot-water washrooms, extra mattresses on request, and a sound speaker.',
    fullVillaPriceLkr: 15000,
    maxGuests: 15,
    roomsCount: 2,
    bedsOverview: '2 Triple Beds per room (4 Triple Beds total) + Extra Mattresses available',
    heroImage: assetUrl('/images/enhanced/villa1-exterior-hero.jpg'),
    secondaryImage: assetUrl('/images/villa1/balcony/v1-bal-1.jpeg'),
    kitchenAmenities: ['Gas Cooker', 'Rice Cooker', 'Refrigerator', 'Full Kitchen Setup'],
    keyFeatures: [
      'Full Air Conditioning in Both Rooms',
      '2 Triple Beds in Each Room',
      'Hot Water Washrooms',
      'Extra Mattresses Provided on Request',
      'Sound Speaker Included',
      'Upper Balcony Overlooking Mango Lawn',
    ],
    extraNote:
      'Up to 15 guests comfortably accommodated with extra mattresses arranged on request.',
    roomOptions: [
      {
        id: 'villa1-full',
        villaId: 'villa1',
        name: 'Villa 01 — Full Villa',
        shortLabel: 'Villa 01 (Full)',
        subtitle: 'Both AC rooms, private balcony, full kitchen (gas, rice cooker, fridge), hot water & speaker',
        priceLkr: 15000,
        unit: 'per night',
        maxGuests: 15,
        bedsSummary: '2 Rooms • 4 Triple Beds + Extra Mattresses',
        hasBalcony: true,
        hasAc: true,
        highlights: [
          'Up to 15 Guests',
          'Both AC Rooms',
          'Gas Cooker, Rice Cooker & Fridge',
          'Hot Water Washrooms',
          'Sound Speaker Included',
          'Extra Mattresses Available',
        ],
        coverImage: assetUrl('/images/enhanced/villa1-exterior-hero.jpg'),
        gallery: [
          '/images/enhanced/villa1-exterior-hero.jpg',
          '/images/villa1/balcony/v1-bal-1.jpeg',
          '/images/villa1/standard/v1-std-4.jpeg',
          '/images/villa1/washroom/v1-bath-3.jpeg',
          '/images/villa1/stairs/v1-stair-4.jpeg',
        ].map(assetUrl),
      },
      {
        id: 'villa1-balcony',
        villaId: 'villa1',
        name: 'Villa 01 — With Balcony Room',
        shortLabel: 'Villa 01 Balcony Room',
        subtitle: 'Upper-floor AC room with private balcony overlooking mango trees & palms',
        priceLkr: 8000,
        unit: 'per night',
        maxGuests: 7,
        bedsSummary: '2 Triple Beds • Private Balcony • AC',
        hasBalcony: true,
        hasAc: true,
        highlights: [
          'Private Garden-View Balcony',
          '2 Triple Beds (Vaulted Teak Ceiling)',
          'Full Air Conditioning',
          'Hot Water Washroom',
          'Sound Speaker Access',
        ],
        coverImage: assetUrl('/images/villa1/balcony/v1-bal-1.jpeg'),
        gallery: [
          '/images/villa1/balcony/v1-bal-1.jpeg',
          '/images/villa1/balcony/v1-bal-7.jpeg',
          '/images/villa1/balcony/v1-bal-10.jpeg',
          '/images/villa1/balcony/v1-bal-4.jpeg',
          '/images/villa1/balcony/v1-bal-2.jpeg',
        ].map(assetUrl),
      },
      {
        id: 'villa1-standard',
        villaId: 'villa1',
        name: 'Villa 01 — Without Balcony Room',
        shortLabel: 'Villa 01 Without Balcony',
        subtitle: 'Quiet, airy AC bedroom with vaulted teak ceiling & two triple beds',
        priceLkr: 7000,
        unit: 'per night',
        maxGuests: 7,
        bedsSummary: '2 Triple Beds • Air Conditioned',
        hasBalcony: false,
        hasAc: true,
        highlights: [
          '2 Triple Beds',
          'Full Air Conditioning',
          'Vaulted Teak Timber Ceiling',
          'Hot Water Washroom',
          'Sound Speaker Access',
        ],
        coverImage: assetUrl('/images/villa1/standard/v1-std-4.jpeg'),
        gallery: [
          '/images/villa1/standard/v1-std-4.jpeg',
          '/images/villa1/standard/v1-std-2.jpeg',
          '/images/villa1/standard/v1-std-6.jpeg',
          '/images/villa1/standard/v1-std-8.jpeg',
        ].map(assetUrl),
      },
    ],
  },
  {
    id: 'villa2',
    number: '02',
    name: 'The Garden Cottage Villa',
    sinhalaSubtitle: 'දෙවන විලා එක • Single-Story Family Cottage',
    tagline: 'Cozy gable-roof AC cottage with teak lounge, kitchen & washing machine',
    description:
      'A charming single-story white cottage framed by tropical greenery. Villa 02 offers two serene AC bedrooms (1 double bed + 1 single bed per room), a handcrafted teakwood living area, kitchen with gas & rice cooker, washing machine, hot-water heater, and sound speaker.',
    fullVillaPriceLkr: 8000,
    maxGuests: 10,
    roomsCount: 2,
    bedsOverview: '1 Double Bed + 1 Single Bed per room (Up to 10 guests)',
    heroImage: assetUrl('/images/enhanced/villa2-exterior-hero.jpg'),
    secondaryImage: assetUrl('/images/villa2/living-kitchen/v2-lk-7.jpeg'),
    kitchenAmenities: ['Gas Cooker', 'Rice Cooker', 'Washing Machine', 'Hot Water Heater'],
    keyFeatures: [
      'Full Air Conditioning in Both Rooms',
      '1 Double Bed + 1 Single Bed Each Room',
      'Handcrafted Teakwood Living Lounge',
      'Washing Machine Included',
      'Hot Water Heater & Modern Bath',
      'Sound Speaker Included',
    ],
    extraNote:
      'Ideal for extended family stays or groups up to 10 guests with in-villa washing machine and cozy living lounge.',
    roomOptions: [
      {
        id: 'villa2-full',
        villaId: 'villa2',
        name: 'Villa 02 — Full Villa',
        shortLabel: 'Villa 02 (Full)',
        subtitle: 'Both AC rooms, teak living lounge, kitchen, washing machine, heater & speaker',
        priceLkr: 8000,
        unit: 'per night',
        maxGuests: 10,
        bedsSummary: '2 Rooms • 2 Double + 2 Single Beds',
        hasAc: true,
        highlights: [
          'Up to 10 Guests',
          'Both AC Rooms',
          'Teakwood Living Area',
          'Gas Cooker & Rice Cooker',
          'Washing Machine & Hot Water Heater',
          'Sound Speaker Included',
        ],
        coverImage: assetUrl('/images/enhanced/villa2-exterior-hero.jpg'),
        gallery: [
          '/images/enhanced/villa2-exterior-hero.jpg',
          '/images/villa2/room1/v2-r1-1.jpeg',
          '/images/villa2/room2/v2-r2-3.jpeg',
          '/images/villa2/living-kitchen/v2-lk-7.jpeg',
          '/images/villa2/living-kitchen/v2-lk-6.jpeg',
          '/images/villa2/washroom/v2-bath-2.jpeg',
        ].map(assetUrl),
      },
      {
        id: 'villa2-room1',
        villaId: 'villa2',
        name: 'Villa 02 — Room 01 (AC)',
        shortLabel: 'Villa 02 Room 01',
        subtitle: 'Private AC cottage bedroom with 1 double bed & 1 single bed',
        priceLkr: 4000,
        unit: 'per night',
        maxGuests: 4,
        bedsSummary: '1 Double Bed + 1 Single Bed • AC',
        hasAc: true,
        highlights: [
          '1 Double Bed + 1 Single Bed',
          'Full Air Conditioning',
          'Hot Water Heater Washroom',
          'Solid Teak Furnishings',
          'Garden Porch & Parking Access',
        ],
        coverImage: assetUrl('/images/villa2/room1/v2-r1-1.jpeg'),
        gallery: [
          '/images/villa2/room1/v2-r1-1.jpeg',
          '/images/villa2/room1/v2-r1-2.jpeg',
          '/images/villa2/room1/v2-r1-3.jpeg',
        ].map(assetUrl),
      },
      {
        id: 'villa2-room2',
        villaId: 'villa2',
        name: 'Villa 02 — Room 02 (AC)',
        shortLabel: 'Villa 02 Room 02',
        subtitle: 'Private AC cottage bedroom with 1 double bed & 1 single bed',
        priceLkr: 4000,
        unit: 'per night',
        maxGuests: 4,
        bedsSummary: '1 Double Bed + 1 Single Bed • AC',
        hasAc: true,
        highlights: [
          '1 Double Bed + 1 Single Bed',
          'Full Air Conditioning',
          'Hot Water Heater Washroom',
          'Dressing Mirror & Teak Rack',
          'Garden Porch & Parking Access',
        ],
        coverImage: assetUrl('/images/villa2/room2/v2-r2-3.jpeg'),
        gallery: [
          '/images/villa2/room2/v2-r2-3.jpeg',
          '/images/villa2/room2/v2-r2-1.jpeg',
          '/images/villa2/room2/v2-r2-5.jpeg',
          '/images/villa2/room2/v2-r2-6.jpeg',
        ].map(assetUrl),
      },
    ],
  },
]

export const ALL_BOOKABLE_OPTIONS: RoomOption[] = [
  ...VILLAS[0].roomOptions,
  ...VILLAS[1].roomOptions,
  {
    id: 'both-villas',
    villaId: 'both',
    name: 'Complete Resort — Both Villas (01 & 02)',
    shortLabel: 'Both Villas (Up to 25)',
    subtitle: 'Exclusive use of all 4 AC rooms, both kitchens, lounge, washing machine, speakers & grounds',
    priceLkr: 23000,
    unit: 'per night',
    maxGuests: 25,
    bedsSummary: '4 AC Rooms • Up to 25 Guests • Private Grounds',
    hasBalcony: true,
    hasAc: true,
    highlights: [
      'Exclusive Property Buyout (Up to 25 Guests)',
      'All 4 AC Bedrooms across Both Villas',
      '2 Kitchens + Fridge + Washing Machine',
      'Sound Speakers & Expansive Parking',
    ],
    coverImage: assetUrl('/images/enhanced/villa1-exterior-hero.jpg'),
    gallery: [
      '/images/enhanced/villa1-exterior-hero.jpg',
      '/images/enhanced/villa2-exterior-hero.jpg',
      '/images/villa1/balcony/v1-bal-10.jpeg',
    ].map(assetUrl),
  },
]

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-LK')}`
}
