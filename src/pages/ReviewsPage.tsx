import { useState } from 'react'
import { CheckCircle2, ImagePlus, MessageSquareHeart, Star } from 'lucide-react'
import {
  compressImageFile,
  useResort,
  type GuestReview,
} from '../context/ResortContext'
import { getT } from '../data/translations'

export function ReviewsPage() {
  const { reviews, addReview, lang } = useResort()
  const t = getT(lang)
  const [villaFilter, setVillaFilter] = useState<'All' | GuestReview['villaStayed']>('All')

  // Form state
  const [guestName, setGuestName] = useState('')
  const [location, setLocation] = useState('')
  const [villaStayed, setVillaStayed] = useState<GuestReview['villaStayed']>('Villa 01')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [photo, setPhoto] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const filtered =
    villaFilter === 'All' ? reviews : reviews.filter((r) => r.villaStayed === villaFilter)

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0'

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImageFile(file, 900)
    setPhoto(compressed)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!guestName.trim() || !title.trim() || !comment.trim()) return
    addReview({
      guestName: guestName.trim(),
      location: location.trim() || 'Sri Lanka',
      villaStayed,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      photo: photo || undefined,
    })
    setGuestName('')
    setLocation('')
    setTitle('')
    setComment('')
    setPhoto('')
    setRating(5)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3500)
  }

  return (
    <div className="nature-paper-bg pt-24 pb-24 sm:pt-28">
      <div className="fluid-container">
        {/* Header + Score Summary */}
        <div className="grid items-end gap-8 border-b border-[#DCE3D6] pb-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#D9921E]">
              <MessageSquareHeart className="h-4 w-4 text-[#2E6B38]" />
              {t.reviews.badge}
            </span>
            <h1 className="mt-2 font-display text-[clamp(2.25rem,5vw,4rem)] font-medium tracking-tight text-[#13311A]">
              {t.reviews.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#4E5B50]">
              {t.reviews.subtitle}
            </p>
          </div>

          <div className="mango-canopy-bg rounded-3xl p-6 text-[#F8F5EC] lg:col-span-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-5xl font-semibold text-[#F0B43C]">
                  {avgRating}
                </span>
                <span className="ml-1 text-sm text-[#F8F5EC]/70">/ 5.0</span>
              </div>
              <div className="text-right">
                <div className="flex justify-end gap-0.5 text-[#F0B43C]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-1 text-xs text-[#F8F5EC]/75">
                  {t.reviews.basedOn} {reviews.length} {t.reviews.guestReviews}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12">
          {/* LEFT: Reviews Feed */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Villa 01', 'Villa 02', 'Both Villas'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setVillaFilter(tab)}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    villaFilter === tab
                      ? 'border-[#13311A] bg-[#13311A] text-[#F8F5EC]'
                      : 'border-[#DCE3D6] bg-white text-[#4E5B50] hover:border-[#13311A]/40'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {filtered.map((rev) => (
              <article
                key={rev.id}
                className="rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-xs sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#D9921E]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < rev.rating ? 'fill-current' : 'text-[#DCE3D6]'}`}
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-[#E6EFE3] px-3 py-1 text-[11px] font-semibold text-[#13311A]">
                    {rev.villaStayed} • {rev.date}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-semibold text-[#13311A]">
                  {rev.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5B50]">{rev.comment}</p>

                {rev.photo && (
                  <img
                    src={rev.photo}
                    alt={`Photo by ${rev.guestName}`}
                    className="mt-4 max-h-64 w-full rounded-2xl border border-[#DCE3D6] object-cover"
                  />
                )}

                <div className="mt-5 flex items-center justify-between border-t border-[#DCE3D6] pt-4 text-xs">
                  <div>
                    <strong className="text-[#13311A]">{rev.guestName}</strong>
                    <span className="text-[#4E5B50]"> — {rev.location}</span>
                  </div>
                </div>

                {rev.ownerReply && (
                  <div className="mt-4 rounded-2xl border-l-4 border-[#D9921E] bg-[#F8F5EC] p-4 text-xs">
                    <p className="font-bold text-[#13311A]">{t.reviews.ownerReply}</p>
                    <p className="mt-1 text-[#4E5B50]">{rev.ownerReply}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* RIGHT: Write a Review Interactive Form */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-md sm:p-7">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9921E]">
                {t.reviews.formBadge}
              </span>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#13311A]">
                {t.reviews.formTitle}
              </h2>
              <p className="mt-1 text-xs text-[#4E5B50]">
                {t.reviews.formSub}
              </p>

              {submitted && (
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#E6EFE3] p-3.5 text-xs font-semibold text-[#13311A]">
                  <CheckCircle2 className="h-4 w-4 text-[#2E6B38]" />
                  {t.reviews.formSuccess}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Interactive Star Picker */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                    Your Rating
                  </label>
                  <div className="flex gap-1.5" onMouseLeave={() => setHoverRating(null)}>
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating ?? rating)
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="cursor-pointer rounded-lg p-1 transition hover:scale-115"
                        >
                          <Star
                            className={`h-7 w-7 transition-colors ${
                              active ? 'fill-[#D9921E] text-[#D9921E]' : 'text-[#DCE3D6]'
                            }`}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Sanduni Silva"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                      City / Country
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Kandy, Sri Lanka"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                    Villa Stayed In
                  </label>
                  <select
                    value={villaStayed}
                    onChange={(e) => setVillaStayed(e.target.value as GuestReview['villaStayed'])}
                    className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                  >
                    <option value="Villa 01">Villa 01 — Mango Canopy</option>
                    <option value="Villa 02">Villa 02 — Garden Cottage</option>
                    <option value="Both Villas">Both Villas (Full Compound)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                    Review Headline *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Peaceful stay under the mango trees!"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]">
                    Your Review *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell other guests about the rooms, AC, kitchen, parking, and atmosphere..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
                  />
                </div>

                <div>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#DCE3D6] bg-[#F8F5EC]/40 px-4 py-3 text-xs font-medium text-[#4E5B50] hover:border-[#2E6B38]">
                    <ImagePlus className="h-4 w-4 text-[#2E6B38]" />
                    <span>{photo ? 'Photo attached! Click to change' : 'Attach a stay photo (Optional)'}</span>
                    <input type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full bg-[#13311A] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F8F5EC] transition hover:bg-[#1D4A27]"
                >
                  {t.reviews.publishBtn}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
