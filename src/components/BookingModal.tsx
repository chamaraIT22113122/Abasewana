import { useEffect, useMemo, useState } from 'react'
import { Check, CheckCircle2, Copy, ExternalLink, MessageCircle, X } from 'lucide-react'
import { ALL_BOOKABLE_OPTIONS, formatLkr } from '../data/resortData'
import { getT } from '../data/translations'
import { calculateNights, useResort } from '../context/ResortContext'

interface BookingModalProps {
  open: boolean
  initialOptionId?: string
  initialCheckIn?: string
  initialCheckOut?: string
  initialGuests?: number
  onClose: () => void
}

export function BookingModal({
  open,
  initialOptionId = 'villa1-full',
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests = 4,
  onClose,
}: BookingModalProps) {
  const { addBooking, settings, lang } = useResort()
  const t = getT(lang)
  const [optionId, setOptionId] = useState(initialOptionId)
  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [guests, setGuests] = useState(initialGuests)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [extraMattresses, setExtraMattresses] = useState(0)
  const [notes, setNotes] = useState('')
  const [copied, setCopied] = useState(false)
  const [savedInvoice, setSavedInvoice] = useState<string | null>(null)
  const [whatsappUrl, setWhatsappUrl] = useState<string>('')

  useEffect(() => {
    if (open) {
      setOptionId(initialOptionId || 'villa1-full')
      if (initialCheckIn) setCheckIn(initialCheckIn)
      if (initialCheckOut) setCheckOut(initialCheckOut)
      if (initialGuests) setGuests(initialGuests)
      setSavedInvoice(null)
      setWhatsappUrl('')
    }
  }, [open, initialOptionId, initialCheckIn, initialCheckOut, initialGuests])

  const selected = useMemo(
    () => ALL_BOOKABLE_OPTIONS.find((o) => o.id === optionId) ?? ALL_BOOKABLE_OPTIONS[0],
    [optionId],
  )

  const nights = useMemo(() => calculateNights(checkIn, checkOut), [checkIn, checkOut])
  const totalLkr = selected.priceLkr * nights

  const buildWhatsAppNotificationText = (invoiceRef: string, ci: string, co: string) => {
    const lines = [
      `🥭 *NEW BOOKING ALERT — ABA SEWANA FAMILY RESORT*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `• *Booking Ref:* ${invoiceRef}`,
      `• *Villa / Room:* ${selected.name}`,
      `• *Rate:* ${formatLkr(selected.priceLkr)} / night`,
      `• *Check-In:* ${ci}`,
      `• *Check-Out:* ${co} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
      `• *Guests:* ${guests} (Max ${selected.maxGuests})`,
      extraMattresses > 0 ? `• *Extra Mattresses:* ${extraMattresses}` : null,
      `• *Estimated Total:* ${formatLkr(totalLkr)}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `• *Guest Name:* ${guestName.trim() || 'Website Guest'}`,
      `• *Guest Phone:* ${guestPhone.trim() || 'Not provided'}`,
      notes.trim() ? `• *Notes:* ${notes.trim()}` : null,
      `Please confirm availability & booking.`,
    ].filter(Boolean)
    return lines.join('\n')
  }

  if (!open) return null

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault()
    const ci = checkIn || new Date().toISOString().slice(0, 10)
    const co = checkOut || new Date(Date.now() + 86400000).toISOString().slice(0, 10)

    let inv = savedInvoice
    if (!inv) {
      const created = addBooking({
        optionId: selected.id,
        optionName: selected.name,
        villaId: selected.villaId,
        guestName: guestName.trim() || 'Website Guest',
        guestPhone: guestPhone.trim() || 'Not provided',
        checkIn: ci,
        checkOut: co,
        guests,
        extraMattresses,
        ratePerNight: selected.priceLkr,
        extraCharges: [],
        discount: 0,
        advancePaid: 0,
        status: 'pending',
        notes: notes.trim(),
      })
      inv = created.invoiceNo
      setSavedInvoice(inv)
    }

    const msg = buildWhatsAppNotificationText(inv, ci, co)
    const url = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`
    setWhatsappUrl(url)

    // Immediately notify via WhatsApp
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    const ci = checkIn || new Date().toISOString().slice(0, 10)
    const co = checkOut || new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    try {
      await navigator.clipboard.writeText(
        buildWhatsAppNotificationText(savedInvoice || 'NEW-INQUIRY', ci, co),
      )
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0E2413]/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Direct Booking Estimator"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] border border-[#DCE3D6] bg-[#F8F5EC] p-5 pb-8 shadow-2xl sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Grabber Handle */}
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#DCE3D6] sm:hidden" />

        <div className="flex items-start justify-between gap-4 border-b border-[#DCE3D6] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9921E] sm:text-[11px]">
              {t.booking.badge}
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#13311A] sm:text-3xl">
              {t.booking.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DCE3D6] text-[#13311A] hover:bg-[#E6EFE3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Instant WhatsApp Notification Confirmation Card */}
        {savedInvoice && (
          <div className="mt-4 rounded-2xl border border-[#2E6B38]/35 bg-[#E6EFE3] p-4 text-sm text-[#13311A]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2E6B38]" />
              <div className="flex-1">
                <p className="font-semibold">
                  {t.booking.loggedPrefix} <strong>{savedInvoice}</strong> — WhatsApp notification
                  triggered!
                </p>
                <p className="mt-0.5 text-xs text-[#4E5B50]">
                  If WhatsApp did not open automatically, tap the button below to send your booking
                  alert directly.
                </p>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#13311A] px-4 py-2 text-xs font-bold text-[#F8F5EC]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#F0B43C]" />
                    Open WhatsApp Notification
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="modal-option"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#4E5B50]"
            >
              {t.booking.chooseOption}
            </label>
            <select
              id="modal-option"
              value={optionId}
              onChange={(e) => {
                const id = e.target.value
                setOptionId(id)
                const opt = ALL_BOOKABLE_OPTIONS.find((o) => o.id === id)
                if (opt && guests > opt.maxGuests) setGuests(opt.maxGuests)
              }}
              className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-3 text-sm font-medium text-[#172118] outline-none focus:border-[#13311A]"
            >
              {ALL_BOOKABLE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} — {formatLkr(opt.priceLkr)} / night (Max {opt.maxGuests})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="modal-checkin"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
              >
                {t.booking.checkIn}
              </label>
              <input
                id="modal-checkin"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#13311A]"
              />
            </div>
            <div>
              <label
                htmlFor="modal-checkout"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
              >
                {t.booking.checkOut}
              </label>
              <input
                id="modal-checkout"
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#13311A]"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label
                htmlFor="modal-guests"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
              >
                {t.guests} ({t.maxGuests} {selected.maxGuests})
              </label>
              <input
                id="modal-guests"
                type="number"
                min={1}
                max={selected.maxGuests}
                value={guests}
                onChange={(e) =>
                  setGuests(Math.max(1, Math.min(selected.maxGuests, Number(e.target.value) || 1)))
                }
                className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#13311A]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
              >
                {t.booking.yourName} *
              </label>
              <input
                id="modal-name"
                type="text"
                required
                placeholder="e.g., Kasun Perera"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
              />
            </div>
            <div>
              <label
                htmlFor="modal-phone"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
              >
                {t.booking.phone} *
              </label>
              <input
                id="modal-phone"
                type="tel"
                required
                placeholder="+94 7X XXX XXXX"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
              />
            </div>
          </div>

          {(selected.villaId === 'villa1' || selected.villaId === 'both') && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE3D6] bg-white px-4 py-3 text-sm">
              <div>
                <strong className="font-semibold text-[#13311A]">{t.booking.extraMattresses}</strong>
                <p className="text-xs text-[#4E5B50]">{t.booking.extraMattressesSub}</p>
              </div>
              <input
                type="number"
                min={0}
                max={6}
                value={extraMattresses}
                onChange={(e) =>
                  setExtraMattresses(Math.max(0, Math.min(6, Number(e.target.value) || 0)))
                }
                className="w-16 rounded-lg border border-[#DCE3D6] px-2.5 py-1.5 text-center font-semibold"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="modal-notes"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
            >
              {t.booking.notes}
            </label>
            <input
              id="modal-notes"
              type="text"
              placeholder="e.g., Arriving by van around 2 PM"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#DCE3D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#13311A]"
            />
          </div>

          <div className="mango-canopy-bg rounded-2xl p-4 text-[#F8F5EC] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F8F5EC]/75">
              <span>
                {formatLkr(selected.priceLkr)} × {nights} {nights === 1 ? 'night' : 'nights'}
              </span>
              <span>{t.booking.includedStrip}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-[#F8F5EC]/15 pt-3">
              <span className="text-sm font-medium text-[#F0B43C]">{t.booking.estimatedTotal}</span>
              <span className="font-display text-3xl font-semibold">{formatLkr(totalLkr)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#13311A] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#F8F5EC] shadow-md transition hover:bg-[#1D4A27] active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4 text-[#F0B43C]" />
              {t.booking.submitWhatsapp}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#13311A]/25 bg-white px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#13311A] transition hover:bg-[#E6EFE3]"
            >
              {copied ? <Check className="h-4 w-4 text-[#2E6B38]" /> : <Copy className="h-4 w-4" />}
              {copied ? t.booking.copied : t.booking.copyDetails}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
