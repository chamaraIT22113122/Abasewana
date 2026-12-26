import { useEffect, useState } from 'react'
import { Camera, CheckCircle2, ChevronLeft, ChevronRight, Expand, ImagePlus, Plus, Sparkles, Upload, X } from 'lucide-react'
import { compressImageFile, useResort, type GalleryPhoto } from '../context/ResortContext'
import { getT } from '../data/translations'
import { LightboxModal } from '../components/GallerySection'

type GalleryFilterTab = 'All' | 'Guest Moments' | 'Villa 01' | 'Villa 02' | 'Rooms'

const FILTER_TABS: GalleryFilterTab[] = [
  'All',
  'Guest Moments',
  'Villa 01',
  'Villa 02',
  'Rooms',
]

const UPLOAD_CATEGORIES: GalleryPhoto['category'][] = [
  'Guest Selfies & Moments',
  'Villa 01 • Exterior',
  'Villa 01 • Balcony Room',
  'Villa 01 • Without Balcony',
  'Villa 01 • Washroom & Stairs',
  'Villa 02 • Exterior',
  'Villa 02 • Room 01',
  'Villa 02 • Room 02',
  'Villa 02 • Living & Kitchen',
  'Villa 02 • Washroom',
]

function matchesFilter(photo: GalleryPhoto, tab: GalleryFilterTab): boolean {
  if (tab === 'All') return true
  if (tab === 'Guest Moments') {
    return photo.category === 'Guest Selfies & Moments' || Boolean(photo.isGuestUpload)
  }
  if (tab === 'Villa 01') return photo.category.startsWith('Villa 01')
  if (tab === 'Villa 02') return photo.category.startsWith('Villa 02')
  if (tab === 'Rooms') {
    return (
      photo.category === 'Villa 01 • Balcony Room' ||
      photo.category === 'Villa 01 • Without Balcony' ||
      photo.category === 'Villa 02 • Room 01' ||
      photo.category === 'Villa 02 • Room 02'
    )
  }
  return true
}

// Varied editorial aspect ratios for true asymmetric masonry rhythm
const MASONRY_ASPECTS = [
  'aspect-[4/5]',
  'aspect-[16/10]',
  'aspect-square',
  'aspect-[4/3]',
  'aspect-[3/4]',
  'aspect-[16/11]',
]

export function GalleryPage() {
  const { galleryPhotos, addGalleryPhoto, lang } = useResort()
  const t = getT(lang)
  const [activeCategory, setActiveCategory] = useState<GalleryFilterTab>('All')
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [storyIdx, setStoryIdx] = useState<number | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  // Guest Upload Form
  const [guestName, setGuestName] = useState('')
  const [photoTitle, setPhotoTitle] = useState('')
  const [photoCategory, setPhotoCategory] = useState<GalleryPhoto['category']>(
    'Guest Selfies & Moments',
  )
  const [previewSrc, setPreviewSrc] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)

  const guestStories = galleryPhotos.filter((p) => p.category === 'Guest Selfies & Moments')

  const filtered = galleryPhotos.filter((p) => matchesFilter(p, activeCategory))

  const getCount = (tab: GalleryFilterTab) =>
    galleryPhotos.filter((p) => matchesFilter(p, tab)).length

  // Story keyboard navigation
  useEffect(() => {
    if (storyIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryIdx(null)
      if (e.key === 'ArrowRight') setStoryIdx((i) => (i === null ? null : (i + 1) % guestStories.length))
      if (e.key === 'ArrowLeft')
        setStoryIdx((i) => (i === null ? null : (i - 1 + guestStories.length) % guestStories.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [storyIdx, guestStories.length])

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const dataUrl = await compressImageFile(file, 1100)
      setPreviewSrc(dataUrl)
    } finally {
      setUploading(false)
    }
  }

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!previewSrc || !photoTitle.trim()) return
    addGalleryPhoto({
      src: previewSrc,
      title: photoTitle.trim(),
      category: photoCategory,
      uploadedBy: guestName.trim() || 'Resort Guest',
      isGuestUpload: true,
    })
    setGuestName('')
    setPhotoTitle('')
    setPreviewSrc('')
    setUploadSuccess(true)
    setTimeout(() => {
      setUploadSuccess(false)
      setUploadOpen(false)
    }, 1300)
  }

  return (
    <div className="nature-paper-bg pt-24 pb-24 sm:pt-28">
      <div className="fluid-container">
        {/* Minimal Editorial Header */}
        <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#D9921E]">
              <Camera className="h-4 w-4 text-[#2E6B38]" />
              {t.gallery.badge}
            </span>
            <h1 className="mt-2 font-display text-[clamp(2.35rem,5vw,4.25rem)] leading-[0.98] font-medium tracking-tight text-[#13311A]">
              {t.gallery.titleStart} <span className="italic text-[#D9921E]">{t.gallery.titleAccent}</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full bg-[#13311A] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[#F8F5EC] shadow-md transition hover:bg-[#1D4A27] md:self-auto"
          >
            <ImagePlus className="h-4 w-4 text-[#F0B43C]" />
            {t.gallery.shareSelfie}
          </button>
        </div>

        {/* INSTAGRAM-STYLE GUEST SELFIE STORIES BAR */}
        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto border-y border-[#DCE3D6] py-6">
          {/* Add Your Story Button */}
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="group flex shrink-0 cursor-pointer flex-col items-center gap-2"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-[#D9921E] bg-[#FBF1D9]/60 text-[#13311A] transition group-hover:scale-105 group-hover:bg-[#F0B43C]">
              <Plus className="h-7 w-7" />
            </div>
            <span className="text-xs font-semibold text-[#13311A]">{t.gallery.addSelfieCircle}</span>
          </button>

          {/* Guest Story Circles */}
          {guestStories.map((story, idx) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setStoryIdx(idx)}
              className="group flex shrink-0 cursor-pointer flex-col items-center gap-2"
            >
              <div className="rounded-full bg-gradient-to-tr from-[#D9921E] via-[#F0B43C] to-[#2E6B38] p-[3px] shadow-sm transition group-hover:scale-105">
                <div className="h-[74px] w-[74px] overflow-hidden rounded-full border-2 border-[#F8F5EC] bg-white">
                  <img
                    src={story.src}
                    alt={story.uploadedBy}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <span className="max-w-[84px] truncate text-xs font-medium text-[#4E5B50] group-hover:text-[#13311A]">
                {story.uploadedBy}
              </span>
            </button>
          ))}
        </div>

        {/* Clean 5-Tab Filter Bar */}
        <div className="mt-7 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveCategory(tab)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                activeCategory === tab
                  ? 'bg-[#13311A] text-[#F8F5EC] shadow-sm'
                  : 'bg-white/80 text-[#4E5B50] ring-1 ring-[#DCE3D6] hover:text-[#13311A]'
              }`}
            >
              {tab === 'Guest Moments' && (
                <Sparkles className="h-3.5 w-3.5 text-[#F0B43C]" />
              )}
              <span>{t.gallery.tabs[tab]}</span>
              <span className="text-[10px] opacity-65">{getCount(tab)}</span>
            </button>
          ))}
        </div>

        {/* BORDERLESS ASYMMETRIC EDITORIAL MASONRY */}
        <div className="mt-8 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3 2xl:columns-4">
          {filtered.map((item, idx) => {
            const aspectClass = MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length]
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative block w-full break-inside-avoid cursor-pointer overflow-hidden rounded-2xl bg-[#13311A] text-left"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className={`editorial-photo w-full object-cover transition-transform duration-700 group-hover:scale-[1.06] ${aspectClass}`}
                />

                {/* Subtle Guest Badge Only on Guest Selfies */}
                {item.isGuestUpload && (
                  <span className="absolute top-3 left-3 rounded-full bg-[#F0B43C]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#13311A] shadow-sm backdrop-blur-sm">
                    {item.uploadedBy}
                  </span>
                )}

                {/* Hover-Only Glassmorphic Caption (Clean unobstructed photo at rest!) */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 rounded-xl border border-[#F8F5EC]/20 bg-[#102815]/80 p-3.5 text-[#F8F5EC] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#F0B43C]">
                        {item.category}
                      </span>
                      <p className="truncate font-display text-lg font-medium">{item.title}</p>
                    </div>
                    <Expand className="h-4 w-4 shrink-0 text-[#F0B43C]" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* FULLSCREEN GUEST SELFIE STORY VIEWER */}
      {storyIdx !== null && guestStories[storyIdx] && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#09140B]/95 p-4 backdrop-blur-xl"
          onClick={() => setStoryIdx(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#F8F5EC]/15 bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Story Progress Bars */}
            <div className="absolute inset-x-4 top-3 z-20 flex gap-1.5">
              {guestStories.map((s, i) => (
                <div
                  key={s.id}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
                >
                  <div
                    className={`h-full rounded-full bg-[#F0B43C] transition-all duration-300 ${
                      i <= storyIdx ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute inset-x-4 top-7 z-20 flex items-center justify-between text-white">
              <div>
                <p className="text-sm font-bold">{guestStories[storyIdx].uploadedBy}</p>
                <p className="text-[11px] text-white/75">{guestStories[storyIdx].createdAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setStoryIdx(null)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <img
              src={guestStories[storyIdx].src}
              alt={guestStories[storyIdx].title}
              className="aspect-[3/4] w-full object-cover"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 text-white">
              <p className="font-display text-2xl font-medium">{guestStories[storyIdx].title}</p>
              <p className="mt-1 text-xs text-[#F0B43C]">Aba Sewana Family Resort • Guest Moment</p>
            </div>

            {/* Tap Controls */}
            <button
              type="button"
              onClick={() =>
                setStoryIdx((storyIdx - 1 + guestStories.length) % guestStories.length)
              }
              aria-label="Previous story"
              className="absolute top-1/2 left-2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setStoryIdx((storyIdx + 1) % guestStories.length)}
              aria-label="Next story"
              className="absolute top-1/2 right-2 z-20 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <LightboxModal
          images={filtered.map((f) => f.src)}
          title={filtered[lightboxIdx]?.title ?? 'Aba Sewana Gallery'}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}

      {/* Guest Photo Upload Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0E2413]/80 p-4 backdrop-blur-sm"
          onClick={() => setUploadOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#DCE3D6] bg-[#F8F5EC] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#DCE3D6] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D9921E]">
                  {t.gallery.modalBadge}
                </span>
                <h3 className="mt-1 font-display text-3xl font-semibold text-[#13311A]">
                  {t.gallery.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DCE3D6] text-[#13311A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {uploadSuccess ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#2E6B38]" />
                <p className="mt-3 font-display text-2xl font-semibold text-[#13311A]">
                  Your Photo is Now Live!
                </p>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="mt-5 space-y-4">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DCE3D6] bg-white p-5 transition hover:border-[#2E6B38]">
                  {previewSrc ? (
                    <img
                      src={previewSrc}
                      alt="Upload preview"
                      className="max-h-48 rounded-xl object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="h-7 w-7 text-[#2E6B38]" />
                      <span className="mt-2 text-xs font-medium text-[#4E5B50]">
                        {uploading ? 'Optimizing photo...' : 'Click to choose JPG or PNG photo'}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  required
                  placeholder="Caption (e.g., Family selfie under the mango trees!)"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Your Name (e.g., Ruwan)"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                  />
                  <select
                    value={photoCategory}
                    onChange={(e) => setPhotoCategory(e.target.value as GalleryPhoto['category'])}
                    className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                  >
                    {UPLOAD_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!previewSrc || !photoTitle.trim()}
                  className="w-full cursor-pointer rounded-full bg-[#13311A] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F8F5EC] transition hover:bg-[#1D4A27] disabled:opacity-50"
                >
                  {t.gallery.publishCta}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
