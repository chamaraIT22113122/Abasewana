import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

interface RouteMeta {
  title: string
  description: string
  canonical: string
  robots?: string
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Aba Sewana Family Resort | Best Hotel & AC Villas in Anuradhapura',
    description:
      'Top-rated family hotel & private AC villas in Anuradhapura, Sri Lanka. AC rooms from LKR 4,000, full villas up to 25 guests, kitchens, hot water, speakers & big van parking.',
    canonical: 'https://abasewana.lk/',
  },
  '/villas': {
    title: 'Anuradhapura Villas, AC Rooms & Live Calendar | Aba Sewana',
    description:
      'Check live booked dates & rates at Aba Sewana Anuradhapura. Villa 01 (LKR 15,000, up to 15 guests), Villa 02 (LKR 8,000, up to 10 guests), and AC rooms from LKR 4,000.',
    canonical: 'https://abasewana.lk/villas',
  },
  '/gallery': {
    title: 'Photo Gallery & Guest Moments | Aba Sewana Anuradhapura',
    description:
      'Browse real photos of Villa 01, Villa 02, AC rooms, kitchens, hot-water washrooms, mango-tree grounds & guest selfies at Aba Sewana Family Resort in Anuradhapura.',
    canonical: 'https://abasewana.lk/gallery',
  },
  '/reviews': {
    title: 'Guest Reviews & Ratings | Aba Sewana Hotel Anuradhapura',
    description:
      'Read verified 5-star guest reviews from families and pilgrimage groups who stayed at Aba Sewana Family Resort in Anuradhapura, Sri Lanka.',
    canonical: 'https://abasewana.lk/reviews',
  },
  '/admin': {
    title: 'Owner Admin Portal | Aba Sewana Family Resort',
    description: 'Private owner management portal for Aba Sewana Family Resort Anuradhapura.',
    canonical: 'https://abasewana.lk/admin',
    robots: 'noindex, nofollow',
  },
}

export function RouteSeo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? ROUTE_META['/']
    document.title = meta.title

    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute('name', name)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('description', meta.description)
    setMeta('robots', meta.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1')

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', meta.canonical)
  }, [pathname])

  return null
}
