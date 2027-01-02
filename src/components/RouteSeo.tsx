import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ALL_BOOKABLE_OPTIONS, RESORT_CONFIG, VILLAS, formatLkr } from '../data/resortData'
import { ANURADHAPURA_FAQS } from '../data/faqData'
import { useResort } from '../context/ResortContext'
import { buildAbsoluteAssetUrl, buildCanonicalUrl, getSiteBaseUrl } from '../utils/seo'

const DYNAMIC_LD_SCRIPT_ID = 'abasewana-dynamic-jsonld'

function setMetaByName(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setMetaByProperty(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function RouteSeo() {
  const { pathname } = useLocation()
  const { settings, reviews, lang } = useResort()

  useEffect(() => {
    const minPrice = Math.min(...ALL_BOOKABLE_OPTIONS.map((o) => o.priceLkr))
    const maxPrice = Math.max(...ALL_BOOKABLE_OPTIONS.map((o) => o.priceLkr))
    const maxCapacity = Math.max(...ALL_BOOKABLE_OPTIONS.map((o) => o.maxGuests))
    const villa1 = VILLAS[0]
    const villa2 = VILLAS[1]

    const canonical = buildCanonicalUrl(pathname)
    const homeUrl = buildCanonicalUrl('/')
    const siteBase = getSiteBaseUrl()
    const heroImg = buildAbsoluteAssetUrl('/images/enhanced/villa1-exterior-hero.jpg')
    const villa2Img = buildAbsoluteAssetUrl('/images/enhanced/villa2-exterior-hero.jpg')
    const balconyImg = buildAbsoluteAssetUrl('/images/villa1/balcony/v1-bal-1.jpeg')
    const logoImg = buildAbsoluteAssetUrl('/images/logo.jpeg')

    const reviewCount = reviews.length
    const avgRating =
      reviewCount > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
        : '5.0'

    const routeConfigs: Record<
      string,
      { title: string; description: string; image: string; robots?: string; crumbName: string }
    > = {
      '/': {
        title: `Aba Sewana Family Resort | Best Anuradhapura Resort, AC Rooms & Private Villas`,
        description: `Top-rated Anuradhapura family resort & private AC villas in Galkulama (50036). AC rooms from ${formatLkr(minPrice)}/night, full villas up to ${maxCapacity} guests, self-catering kitchens, hot water, speakers & big van/bus parking near Anuradhapura Sacred City.`,
        image: heroImg,
        crumbName: 'Home — Anuradhapura Resort & AC Rooms',
      },
      '/villas': {
        title: `Anuradhapura Resort Rooms, AC Villas & Live Calendar | Aba Sewana`,
        description: `Check live availability & transparent LKR rates at Aba Sewana Anuradhapura. ${villa1.name} (${formatLkr(villa1.fullVillaPriceLkr)}, up to ${villa1.maxGuests} guests), ${villa2.name} (${formatLkr(villa2.fullVillaPriceLkr)}, up to ${villa2.maxGuests} guests), and individual AC rooms from ${formatLkr(minPrice)}.`,
        image: villa2Img,
        crumbName: 'Villas, Rooms & Availability Calendar',
      },
      '/gallery': {
        title: `Photo Gallery & Guest Moments | Aba Sewana Resort Anuradhapura`,
        description: `Real photos of Villa 01, Villa 02, AC bedrooms, self-catering kitchens, hot-water washrooms, mango-tree grounds & guest selfies at AMBA Sewana Family Resort in Galkulama, Anuradhapura.`,
        image: balconyImg,
        crumbName: 'Photo Gallery',
      },
      '/reviews': {
        title: `Guest Reviews (${avgRating}★) | Aba Sewana Family Resort Anuradhapura`,
        description: `Read ${reviewCount} verified guest reviews (${avgRating}/5 rating) from families and pilgrimage groups who stayed at AMBA Sewana Family Resort in Galkulama, Anuradhapura, Sri Lanka.`,
        image: heroImg,
        crumbName: 'Guest Reviews',
      },
      '/admin': {
        title: 'Owner Admin Portal | Aba Sewana Family Resort',
        description: 'Private owner management portal for Aba Sewana Family Resort.',
        image: logoImg,
        robots: 'noindex, nofollow, noarchive',
        crumbName: 'Admin',
      },
    }

    const current = routeConfigs[pathname] ?? routeConfigs['/']
    const isAdmin = pathname === '/admin'

    document.title = current.title
    setMetaByName('description', current.description)
    setMetaByName(
      'robots',
      current.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    )
    setMetaByName(
      'keywords',
      'Anuradhapura resort, Anuradhapura resort rooms, hotel in Anuradhapura, best hotel in Anuradhapura, AC rooms in Anuradhapura, family resort Anuradhapura, Galkulama resort Anuradhapura, holiday bungalow Anuradhapura, private villa Anuradhapura, group accommodation Anuradhapura, pilgrimage stay Anuradhapura, rooms near Sri Maha Bodhi, AMBA Sewana Family Resort, Aba Sewana Anuradhapura, අඹ සෙවණ අනුරාධපුර, අනුරාධපුර හෝටල්, අනුරාධපුර AC කාමර',
    )
    setMetaByName('geo.region', 'LK-71')
    setMetaByName('geo.placename', settings.locationAddress)
    setMetaByName('geo.position', `${settings.latitude};${settings.longitude}`)
    setMetaByName('ICBM', `${settings.latitude}, ${settings.longitude}`)

    // Open Graph
    setMetaByProperty('og:type', 'website')
    setMetaByProperty('og:site_name', `${RESORT_CONFIG.brandFull} Anuradhapura`)
    setMetaByProperty('og:title', current.title)
    setMetaByProperty('og:description', current.description)
    setMetaByProperty('og:url', canonical)
    setMetaByProperty('og:image', current.image)
    setMetaByProperty('og:locale', lang === 'si' ? 'si_LK' : 'en_LK')

    // Twitter / X
    setMetaByName('twitter:card', 'summary_large_image')
    setMetaByName('twitter:title', current.title)
    setMetaByName('twitter:description', current.description)
    setMetaByName('twitter:image', current.image)

    // Canonical Link
    let canonicalEl = document.querySelector('link[rel="canonical"]')
    if (!canonicalEl) {
      canonicalEl = document.createElement('link')
      canonicalEl.setAttribute('rel', 'canonical')
      document.head.appendChild(canonicalEl)
    }
    canonicalEl.setAttribute('href', canonical)

    // Remove static fallback JSON-LD once dynamic graph is mounted so crawlers don't see duplicates
    document.querySelectorAll('script[data-static-seo="true"]').forEach((el) => el.remove())

    // Don't emit public rich snippets on /admin
    let ldScript = document.getElementById(DYNAMIC_LD_SCRIPT_ID) as HTMLScriptElement | null
    if (isAdmin) {
      ldScript?.remove()
      return
    }

    if (!ldScript) {
      ldScript = document.createElement('script')
      ldScript.id = DYNAMIC_LD_SCRIPT_ID
      ldScript.type = 'application/ld+json'
      document.head.appendChild(ldScript)
    }

    const breadcrumbs = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home — Anuradhapura Resort & AC Rooms',
        item: homeUrl,
      },
    ]
    if (pathname !== '/') {
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: current.crumbName,
        item: canonical,
      })
    }

    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': ['Hotel', 'Resort', 'LodgingBusiness'],
          '@id': `${homeUrl}#resort`,
          name: RESORT_CONFIG.brandFull,
          alternateName: [
            'AMBA Sewana Family Resort — අඹ සෙවන',
            'අඹ Sewana Family Resort',
            'Abha Sewana Anuradhapura',
            'Aba Sewana Hotel & Villas Anuradhapura',
          ],
          description: current.description,
          url: homeUrl,
          image: [heroImg, villa2Img, balconyImg],
          logo: logoImg,
          telephone: settings.phoneDisplay,
          email: settings.email,
          priceRange: `${formatLkr(minPrice)} - ${formatLkr(maxPrice)}`,
          currenciesAccepted: 'LKR',
          paymentAccepted: 'Cash, Bank Transfer',
          checkinTime: '14:00',
          checkoutTime: '11:00',
          numberOfRooms: VILLAS.reduce((sum, v) => sum + v.roomsCount, 0),
          hasMap: settings.googleMapsUrl,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Galkulama',
            addressLocality: 'Anuradhapura',
            addressRegion: 'North Central Province',
            postalCode: '50036',
            addressCountry: 'LK',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: settings.latitude,
            longitude: settings.longitude,
          },
          areaServed: [
            { '@type': 'City', name: 'Anuradhapura' },
            { '@type': 'Place', name: 'Galkulama, Anuradhapura' },
            { '@type': 'Place', name: 'Anuradhapura Sacred City' },
            { '@type': 'Place', name: 'Mihintale' },
          ],
          amenityFeature: [
            { '@type': 'LocationFeatureSpecification', name: 'Air Conditioning in All Rooms', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Hot Water Washrooms', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Self-Catering Kitchens (Gas Cooker & Rice Cooker)', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Refrigerator (Villa 01)', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Washing Machine (Villa 02)', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Sound Speakers Included', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Free Large Private Parking for Cars, Vans & Pilgrimage Buses', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'Shaded Mango-Tree Garden Lawn', value: true },
          ],
          containsPlace: VILLAS.map((v) => ({
            '@type': 'Accommodation',
            name: `Villa ${v.number} — ${v.name}`,
            description: v.description,
            numberOfRooms: v.roomsCount,
            occupancy: {
              '@type': 'QuantitativeValue',
              maxValue: v.maxGuests,
            },
            amenityFeature: v.keyFeatures.map((feat) => ({
              '@type': 'LocationFeatureSpecification',
              name: feat,
              value: true,
            })),
          })),
          makesOffer: ALL_BOOKABLE_OPTIONS.map((opt) => ({
            '@type': 'Offer',
            name: opt.name,
            description: opt.subtitle,
            price: String(opt.priceLkr),
            priceCurrency: 'LKR',
            availability: 'https://schema.org/InStock',
            url: buildCanonicalUrl('/villas'),
          })),
          ...(reviewCount > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: avgRating,
                  reviewCount: String(reviewCount),
                  bestRating: '5',
                  worstRating: '1',
                },
                review: reviews.slice(0, 6).map((r) => ({
                  '@type': 'Review',
                  author: { '@type': 'Person', name: r.guestName },
                  datePublished: r.date,
                  name: r.title,
                  reviewBody: r.comment,
                  reviewRating: {
                    '@type': 'Rating',
                    ratingValue: String(r.rating),
                    bestRating: '5',
                  },
                })),
              }
            : {}),
          potentialAction: {
            '@type': 'ReserveAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `https://wa.me/${settings.whatsappNumber}`,
              inLanguage: ['en', 'si'],
              actionPlatform: [
                'http://schema.org/DesktopWebPlatform',
                'http://schema.org/MobileWebPlatform',
              ],
            },
            result: {
              '@type': 'LodgingReservation',
              name: 'Direct Villa or AC Room Reservation at Aba Sewana Anuradhapura',
            },
          },
        },
        {
          '@type': 'WebSite',
          '@id': `${homeUrl}#website`,
          name: `${RESORT_CONFIG.brandFull} Anuradhapura`,
          alternateName: 'AMBA Sewana Family Resort — අඹ සෙවන',
          url: siteBase ? `${siteBase}/` : homeUrl,
          inLanguage: ['en', 'si'],
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: breadcrumbs,
        },
        {
          '@type': 'FAQPage',
          '@id': `${homeUrl}#faq`,
          mainEntity: ANURADHAPURA_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.qEn,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.aEn,
            },
          })),
        },
      ],
    }

    ldScript.textContent = JSON.stringify(graph)
  }, [pathname, settings, reviews, lang])

  return null
}
