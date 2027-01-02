import { useEffect, useMemo, useState } from 'react'
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  FileText,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  MessageSquareReply,
  Plus,
  Printer,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react'
import { ALL_BOOKABLE_OPTIONS, RESORT_CONFIG, formatLkr } from '../data/resortData'
import { getT } from '../data/translations'
import {
  calculateBookingTotals,
  compressImageFile,
  generateWhatsAppBillMessage,
  useResort,
  type BookingRecord,
  type BookingStatus,
  type GalleryPhoto,
} from '../context/ResortContext'
import {
  clearFailedAttempts,
  endAdminSession,
  getLockoutRemainingSeconds,
  isAdminConfigured,
  isAdminSessionActive,
  recordFailedAttempt,
  setAdminPasscode,
  startAdminSession,
  verifyAdminPasscode,
} from '../utils/adminAuth'

function getIsoOffsetDate(daysFromToday: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  return d.toISOString().slice(0, 10)
}

type AdminTab = 'bookings' | 'ebill' | 'gallery' | 'reviews' | 'settings'

export function AdminPage() {
  const {
    bookings,
    galleryPhotos,
    reviews,
    settings,
    addBooking,
    updateBooking,
    deleteBooking,
    addGalleryPhoto,
    deleteGalleryPhoto,
    deleteReview,
    replyToReview,
    updateSettings,
    lang,
  } = useResort()
  const t = getT(lang)

  const [configured, setConfigured] = useState<boolean>(() => isAdminConfigured())
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminSessionActive())
  const [pinInput, setPinInput] = useState('')
  const [setupPasscode, setSetupPasscode] = useState('')
  const [setupConfirm, setSetupConfirm] = useState('')
  const [authError, setAuthError] = useState('')
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() => getLockoutRemainingSeconds())
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings')

  // Passcode rotation state (Settings tab)
  const [currentPasscode, setCurrentPasscode] = useState('')
  const [nextPasscode, setNextPasscode] = useState('')
  const [confirmNextPasscode, setConfirmNextPasscode] = useState('')
  const [passcodeMessage, setPasscodeMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  // New Booking Form State (dynamic dates relative to today)
  const [newGuestName, setNewGuestName] = useState('')
  const [newGuestPhone, setNewGuestPhone] = useState('')
  const [newOptionId, setNewOptionId] = useState('villa1-full')
  const [newCheckIn, setNewCheckIn] = useState(() => getIsoOffsetDate(1))
  const [newCheckOut, setNewCheckOut] = useState(() => getIsoOffsetDate(3))
  const [newGuests, setNewGuests] = useState(8)
  const [newAdvance, setNewAdvance] = useState(5000)
  const [newStatus, setNewStatus] = useState<BookingStatus>('confirmed')
  const [notifyWhatsappOnSave, setNotifyWhatsappOnSave] = useState(true)

  useEffect(() => {
    if (lockoutSeconds <= 0) return
    const timer = window.setInterval(() => {
      const rem = getLockoutRemainingSeconds()
      setLockoutSeconds(rem)
      if (rem <= 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [lockoutSeconds])

  // E-Bill State
  const [selectedBillId, setSelectedBillId] = useState<string>(bookings[0]?.id ?? '')
  const [extraLabel, setExtraLabel] = useState('')
  const [extraAmount, setExtraAmount] = useState('')

  // Gallery Upload State
  const [imgTitle, setImgTitle] = useState('')
  const [imgCategory, setImgCategory] = useState<GalleryPhoto['category']>('Villa 01 • Exterior')
  const [imgPreview, setImgPreview] = useState('')

  // Review Reply State
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})

  // Settings Form State
  const [settingsSaved, setSettingsSaved] = useState(false)

  const selectedBill = useMemo(
    () => bookings.find((b) => b.id === selectedBillId) ?? bookings[0] ?? null,
    [bookings, selectedBillId],
  )

  const kpis = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed')
    const pending = bookings.filter((b) => b.status === 'pending')
    const totalRevenue = confirmed.reduce((sum, b) => sum + calculateBookingTotals(b).grandTotal, 0)
    return {
      confirmedCount: confirmed.length,
      pendingCount: pending.length,
      totalRevenue,
      photosCount: galleryPhotos.length,
    }
  }, [bookings, galleryPhotos.length])

  const handleFirstTimeSetup = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    const trimmed = setupPasscode.trim()
    if (trimmed.length < 6) {
      setAuthError('Passcode must be at least 6 characters long.')
      return
    }
    if (trimmed !== setupConfirm.trim()) {
      setAuthError('Passcodes do not match.')
      return
    }
    await setAdminPasscode(trimmed)
    setConfigured(true)
    startAdminSession()
    setUnlocked(true)
    setSetupPasscode('')
    setSetupConfirm('')
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    const remaining = getLockoutRemainingSeconds()
    if (remaining > 0) {
      setLockoutSeconds(remaining)
      setAuthError(`Too many attempts. Try again in ${remaining}s.`)
      return
    }
    const valid = await verifyAdminPasscode(pinInput)
    if (valid) {
      clearFailedAttempts()
      startAdminSession()
      setUnlocked(true)
      setPinInput('')
      setAuthError('')
    } else {
      const { lockedSeconds } = recordFailedAttempt()
      if (lockedSeconds > 0) {
        setLockoutSeconds(lockedSeconds)
        setAuthError(`Too many failed attempts. Locked for ${lockedSeconds}s.`)
      } else {
        setAuthError('Incorrect passcode. Please try again.')
      }
    }
  }

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasscodeMessage(null)
    const ok = await verifyAdminPasscode(currentPasscode)
    if (!ok) {
      setPasscodeMessage({ type: 'err', text: 'Current passcode is incorrect.' })
      return
    }
    if (nextPasscode.trim().length < 6) {
      setPasscodeMessage({ type: 'err', text: 'New passcode must be at least 6 characters.' })
      return
    }
    if (nextPasscode.trim() !== confirmNextPasscode.trim()) {
      setPasscodeMessage({ type: 'err', text: 'New passcodes do not match.' })
      return
    }
    await setAdminPasscode(nextPasscode.trim())
    startAdminSession()
    setCurrentPasscode('')
    setNextPasscode('')
    setConfirmNextPasscode('')
    setPasscodeMessage({ type: 'ok', text: 'Admin passcode updated securely.' })
  }

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGuestName.trim() || !newCheckIn || !newCheckOut) return
    const opt = ALL_BOOKABLE_OPTIONS.find((o) => o.id === newOptionId) ?? ALL_BOOKABLE_OPTIONS[0]
    const created = addBooking({
      optionId: opt.id,
      optionName: opt.name,
      villaId: opt.villaId,
      guestName: newGuestName.trim(),
      guestPhone: newGuestPhone.trim() || settings.whatsappNumber,
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      guests: newGuests,
      extraMattresses: 0,
      ratePerNight: opt.priceLkr,
      extraCharges: [],
      discount: 0,
      advancePaid: newAdvance,
      status: newStatus,
      notes: 'Created via Admin Portal',
    })
    setSelectedBillId(created.id)
    if (notifyWhatsappOnSave) {
      handleSendWhatsAppBill(created)
    }
    setNewGuestName('')
    setNewGuestPhone('')
  }

  const handleAddExtraCharge = (booking: BookingRecord) => {
    const amt = Number(extraAmount)
    if (!extraLabel.trim() || !amt || amt <= 0) return
    updateBooking(booking.id, {
      extraCharges: [...booking.extraCharges, { label: extraLabel.trim(), amount: amt }],
    })
    setExtraLabel('')
    setExtraAmount('')
  }

  const handleSendWhatsAppBill = (booking: BookingRecord) => {
    const cleanPhone = booking.guestPhone.replace(/[^0-9]/g, '') || settings.whatsappNumber
    const msg = generateWhatsAppBillMessage(booking, settings)
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
  }

  const handleAdminImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImageFile(file, 1200)
    setImgPreview(compressed)
  }

  const handleAdminAddPhoto = (e: React.FormEvent) => {
    e.preventDefault()
    if (!imgPreview || !imgTitle.trim()) return
    addGalleryPhoto({
      src: imgPreview,
      title: imgTitle.trim(),
      category: imgCategory,
      uploadedBy: 'Aba Sewana Admin',
      isGuestUpload: false,
    })
    setImgTitle('')
    setImgPreview('')
  }

  // PASSCODE LOCK / FIRST-TIME SETUP SCREEN (Zero hardcoded credentials)
  if (!unlocked) {
    return (
      <div className="nature-paper-bg flex min-h-[85vh] items-center justify-center px-5 pt-28 pb-20">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE3D6] bg-white p-8 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EFE3] text-[#13311A]">
            {configured ? <Lock className="h-7 w-7" /> : <ShieldCheck className="h-7 w-7" />}
          </div>
          <h1 className="mt-5 text-center font-display text-3xl font-semibold text-[#13311A]">
            {configured ? t.admin.lockTitle : 'Initialize Owner Access'}
          </h1>
          <p className="mt-2 text-center text-xs leading-relaxed text-[#4E5B50]">
            {configured
              ? t.admin.lockDesc
              : 'No admin passcode is configured on this device yet. Create a private owner passcode (6+ characters) stored as a SHA-256 hash.'}
          </p>

          {!configured ? (
            <form onSubmit={handleFirstTimeSetup} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="setup-passcode"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
                >
                  Create Owner Passcode
                </label>
                <input
                  id="setup-passcode"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={setupPasscode}
                  onChange={(e) => setSetupPasscode(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/60 px-4 py-3 text-center text-base font-semibold tracking-widest outline-none focus:border-[#13311A]"
                />
              </div>
              <div>
                <label
                  htmlFor="setup-confirm"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
                >
                  Confirm Passcode
                </label>
                <input
                  id="setup-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={setupConfirm}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/60 px-4 py-3 text-center text-base font-semibold tracking-widest outline-none focus:border-[#13311A]"
                />
              </div>
              {authError && (
                <p className="text-center text-xs font-semibold text-[#C44536]">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#13311A] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F8F5EC] transition hover:bg-[#1D4A27]"
              >
                Set Passcode &amp; Unlock
              </button>
            </form>
          ) : (
            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-pin"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4E5B50]"
                >
                  {t.admin.enterPin}
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  autoComplete="current-password"
                  disabled={lockoutSeconds > 0}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/60 px-4 py-3 text-center text-lg font-bold tracking-[0.3em] outline-none focus:border-[#13311A] disabled:opacity-50"
                />
                {authError && (
                  <p className="mt-2 text-center text-xs font-semibold text-[#C44536]">
                    {authError}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={lockoutSeconds > 0 || !pinInput.trim()}
                className="w-full cursor-pointer rounded-full bg-[#13311A] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F8F5EC] transition hover:bg-[#1D4A27] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {lockoutSeconds > 0 ? `Locked (${lockoutSeconds}s)` : t.admin.unlockBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="nature-paper-bg pt-24 pb-24 sm:pt-28">
      <div className="fluid-container">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3D6] pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9921E]">
              {t.admin.consoleBadge}
            </span>
            <h1 className="mt-1 font-display text-4xl font-semibold text-[#13311A]">
              {t.admin.consoleTitle}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              endAdminSession()
              setUnlocked(false)
              setPinInput('')
            }}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-[#DCE3D6] bg-white px-4 py-2 text-xs font-semibold text-[#4E5B50] hover:border-[#13311A] hover:text-[#13311A]"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.admin.lockBtn}
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#DCE3D6] bg-white p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B50]">
              Confirmed Bookings
            </span>
            <p className="mt-1 font-display text-4xl font-semibold text-[#13311A]">
              {kpis.confirmedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE3D6] bg-white p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B50]">
              Confirmed Revenue
            </span>
            <p className="mt-1 font-display text-4xl font-semibold text-[#2E6B38]">
              {formatLkr(kpis.totalRevenue)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE3D6] bg-[#FBF1D9]/60 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7D4F09]">
              Pending Requests
            </span>
            <p className="mt-1 font-display text-4xl font-semibold text-[#7D4F09]">
              {kpis.pendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCE3D6] bg-white p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B50]">
              Gallery Photos
            </span>
            <p className="mt-1 font-display text-4xl font-semibold text-[#13311A]">
              {kpis.photosCount}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar mt-8 flex w-full min-w-0 gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {(
            [
              ['bookings', t.admin.tabBookings, CalendarPlus],
              ['ebill', t.admin.tabEbill, FileText],
              ['gallery', t.admin.tabGallery, ImagePlus],
              ['reviews', t.admin.tabReviews, Star],
              ['settings', t.admin.tabSettings, Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                activeTab === id
                  ? 'bg-[#13311A] text-[#F8F5EC] shadow-sm'
                  : 'border border-[#DCE3D6] bg-white text-[#4E5B50] hover:border-[#13311A]/40 hover:text-[#13311A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: BOOKINGS MANAGER */}
        {activeTab === 'bookings' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Add Manual Booking / Block Dates */}
            <form
              onSubmit={handleCreateBooking}
              className="space-y-4 rounded-3xl border border-[#DCE3D6] bg-white p-6 lg:col-span-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[#13311A]">
                Add Booking / Block Dates
              </h2>
              <p className="text-xs text-[#4E5B50]">
                Confirmed bookings immediately mark dates as booked on the public Calendar UI.
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Guest Name / Block Label *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Chamara Family"
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm outline-none focus:border-[#13311A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Guest WhatsApp Number
                </label>
                <input
                  type="tel"
                  placeholder="94771234567"
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm outline-none focus:border-[#13311A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Villa / Room
                </label>
                <select
                  value={newOptionId}
                  onChange={(e) => setNewOptionId(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm outline-none focus:border-[#13311A]"
                >
                  {ALL_BOOKABLE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.shortLabel} ({formatLkr(o.priceLkr)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Check-In
                  </label>
                  <input
                    type="date"
                    required
                    value={newCheckIn}
                    onChange={(e) => setNewCheckIn(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    required
                    value={newCheckOut}
                    onChange={(e) => setNewCheckOut(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={newGuests}
                    onChange={(e) => setNewGuests(Number(e.target.value) || 1)}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Advance (LKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={newAdvance}
                    onChange={(e) => setNewAdvance(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as BookingStatus)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm"
                >
                  <option value="confirmed">Confirmed (Blocks Calendar)</option>
                  <option value="pending">Pending Inquiry</option>
                  <option value="blocked">Owner Maintenance Block</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE3D6] bg-[#F8F5EC]/70 px-3.5 py-2.5 text-xs font-medium text-[#13311A]">
                <input
                  type="checkbox"
                  checked={notifyWhatsappOnSave}
                  onChange={(e) => setNotifyWhatsappOnSave(e.target.checked)}
                  className="h-4 w-4 accent-[#13311A]"
                />
                <span>Notify Guest &amp; Send E-Bill via WhatsApp on Save</span>
              </label>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#13311A] py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#F8F5EC] hover:bg-[#1D4A27]"
              >
                Save Booking &amp; Notify WhatsApp
              </button>
            </form>

            {/* Bookings List */}
            <div className="space-y-4 lg:col-span-8">
              {bookings.map((bk) => {
                const { nights, grandTotal, balanceDue } = calculateBookingTotals(bk)
                return (
                  <div
                    key={bk.id}
                    className="rounded-3xl border border-[#DCE3D6] bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#4E5B50]">
                            {bk.invoiceNo}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              bk.status === 'confirmed'
                                ? 'bg-[#E6EFE3] text-[#13311A]'
                                : bk.status === 'pending'
                                  ? 'bg-[#FBF1D9] text-[#7D4F09]'
                                  : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {bk.status}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#13311A]">
                          {bk.guestName}
                        </h3>
                        <p className="text-xs text-[#4E5B50]">
                          {bk.optionName} • {bk.checkIn} → {bk.checkOut} ({nights}n) • {bk.guests}{' '}
                          guests • {bk.guestPhone}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-display text-2xl font-semibold text-[#13311A]">
                          {formatLkr(grandTotal)}
                        </p>
                        <p className="text-xs text-[#4E5B50]">
                          Balance: <strong className="text-[#2E6B38]">{formatLkr(balanceDue)}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DCE3D6] pt-3">
                      {bk.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => updateBooking(bk.id, { status: 'confirmed' })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#2E6B38] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Confirm
                        </button>
                      )}
                      {bk.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => updateBooking(bk.id, { status: 'cancelled' })}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DCE3D6] px-3.5 py-1.5 text-xs font-semibold text-[#4E5B50] hover:bg-red-50 hover:text-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBillId(bk.id)
                          setActiveTab('ebill')
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FBF1D9] px-3.5 py-1.5 text-xs font-bold text-[#7D4F09] hover:bg-[#F0B43C]/40"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Open E-Bill
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendWhatsAppBill(bk)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#13311A] px-3.5 py-1.5 text-xs font-semibold text-[#F8F5EC]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#F0B43C]" />
                        Send Bill on WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBooking(bk.id)}
                        className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full p-1.5 text-xs text-[#4E5B50] hover:text-red-700"
                        aria-label="Delete booking"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* TAB 2: E-BILL STUDIO + WHATSAPP SENDER */}
        {activeTab === 'ebill' && selectedBill && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="space-y-5 rounded-3xl border border-[#DCE3D6] bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-2xl font-semibold text-[#13311A]">
                Customize E-Bill &amp; Send
              </h2>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Select Booking
                </label>
                <select
                  value={selectedBill.id}
                  onChange={(e) => setSelectedBillId(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm font-medium"
                >
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.invoiceNo} — {b.guestName} ({b.checkIn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Advance Paid (LKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={selectedBill.advancePaid}
                    onChange={(e) =>
                      updateBooking(selectedBill.id, {
                        advancePaid: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Discount (LKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={selectedBill.discount}
                    onChange={(e) =>
                      updateBooking(selectedBill.id, {
                        discount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE3D6] px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Add Extra Line Item */}
              <div className="rounded-2xl bg-[#F8F5EC] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#13311A]">
                  Add Extra Charge (BBQ, Meals, Transport)
                </p>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    placeholder="Item name"
                    value={extraLabel}
                    onChange={(e) => setExtraLabel(e.target.value)}
                    className="flex-1 rounded-xl border border-[#DCE3D6] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="LKR"
                    value={extraAmount}
                    onChange={(e) => setExtraAmount(e.target.value)}
                    className="w-24 rounded-xl border border-[#DCE3D6] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddExtraCharge(selectedBill)}
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#13311A] px-3 text-white"
                    aria-label="Add extra charge"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Send & Print Actions */}
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleSendWhatsAppBill(selectedBill)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#13311A] py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[#F8F5EC] hover:bg-[#1D4A27]"
                >
                  <MessageCircle className="h-4 w-4 text-[#F0B43C]" />
                  Send E-Bill via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#13311A]/25 bg-white py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#13311A] hover:bg-[#E6EFE3]"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save E-Bill PDF
                </button>
              </div>
            </div>

            {/* Right Printable Branded E-Bill Preview */}
            <div className="lg:col-span-7">
              {(() => {
                const { nights, roomSubtotal, grandTotal, balanceDue } =
                  calculateBookingTotals(selectedBill)
                return (
                  <div
                    id="ebill-printable"
                    className="rounded-3xl border border-[#DCE3D6] bg-white p-8 shadow-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#13311A] pb-6">
                      <div className="flex items-center gap-4">
                        <img
                          src={RESORT_CONFIG.logo}
                          alt="Aba Sewana Logo"
                          className="h-16 w-16 rounded-full border-2 border-[#D9921E] object-cover"
                        />
                        <div>
                          <h3 className="font-display text-3xl font-bold text-[#13311A]">
                            Aba Sewana Family Resort
                          </h3>
                          <p className="font-sinhala text-xs text-[#D9921E]">
                            {RESORT_CONFIG.sinhalaTagline}
                          </p>
                          <p className="text-xs text-[#4E5B50]">{settings.phoneDisplay}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="rounded-full bg-[#E6EFE3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#13311A]">
                          Official E-Bill
                        </span>
                        <p className="mt-2 font-mono text-sm font-bold text-[#13311A]">
                          {selectedBill.invoiceNo}
                        </p>
                        <p className="text-xs text-[#4E5B50]">
                          Date: {new Date().toISOString().slice(0, 10)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 rounded-2xl bg-[#F8F5EC] p-5 text-sm sm:grid-cols-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E5B50]">
                          Billed To
                        </span>
                        <p className="mt-0.5 font-semibold text-[#13311A]">
                          {selectedBill.guestName}
                        </p>
                        <p className="text-xs text-[#4E5B50]">{selectedBill.guestPhone}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E5B50]">
                          Stay Details
                        </span>
                        <p className="mt-0.5 font-semibold text-[#13311A]">
                          {selectedBill.optionName}
                        </p>
                        <p className="text-xs text-[#4E5B50]">
                          {selectedBill.checkIn} → {selectedBill.checkOut} ({nights} nights •{' '}
                          {selectedBill.guests} guests)
                        </p>
                      </div>
                    </div>

                    {/* Line Items */}
                    <table className="mt-6 w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#DCE3D6] text-[11px] uppercase tracking-wider text-[#4E5B50]">
                          <th className="py-2.5">Description</th>
                          <th className="py-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE3D6]/70">
                        <tr>
                          <td className="py-3 font-medium text-[#13311A]">
                            {selectedBill.optionName} ({formatLkr(selectedBill.ratePerNight)} ×{' '}
                            {nights} {nights === 1 ? 'night' : 'nights'})
                          </td>
                          <td className="py-3 text-right font-semibold">
                            {formatLkr(roomSubtotal)}
                          </td>
                        </tr>
                        {selectedBill.extraCharges.map((item, i) => (
                          <tr key={`${item.label}-${i}`}>
                            <td className="py-3 text-[#4E5B50]">{item.label}</td>
                            <td className="py-3 text-right font-medium">
                              {formatLkr(item.amount)}
                            </td>
                          </tr>
                        ))}
                        {selectedBill.discount > 0 && (
                          <tr>
                            <td className="py-3 text-[#2E6B38]">Family / Direct Booking Discount</td>
                            <td className="py-3 text-right font-semibold text-[#2E6B38]">
                              -{formatLkr(selectedBill.discount)}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    <div className="mt-5 space-y-2 border-t-2 border-[#13311A] pt-4 text-sm">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#4E5B50]">Total Amount</span>
                        <span className="font-bold text-[#13311A]">{formatLkr(grandTotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4E5B50]">Advance Paid</span>
                        <span className="font-semibold text-[#2E6B38]">
                          -{formatLkr(selectedBill.advancePaid)}
                        </span>
                      </div>
                      <div className="flex justify-between rounded-xl bg-[#13311A] px-4 py-3 text-base font-bold text-[#F8F5EC]">
                        <span className="text-[#F0B43C]">Balance Payable</span>
                        <span>{formatLkr(balanceDue)}</span>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        )}

        {/* TAB 3: GALLERY MANAGER */}
        {activeTab === 'gallery' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAdminAddPhoto}
              className="space-y-4 rounded-3xl border border-[#DCE3D6] bg-white p-6 lg:col-span-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[#13311A]">
                Add New Resort Image
              </h2>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DCE3D6] bg-[#F8F5EC]/50 p-6 hover:border-[#2E6B38]">
                {imgPreview ? (
                  <img src={imgPreview} alt="Preview" className="max-h-44 rounded-xl object-cover" />
                ) : (
                  <>
                    <Upload className="h-7 w-7 text-[#2E6B38]" />
                    <span className="mt-2 text-xs text-[#4E5B50]">Click to pick image file</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleAdminImagePick} className="hidden" />
              </label>

              <input
                type="text"
                required
                placeholder="Photo title (e.g., Sunset Mango Lawn)"
                value={imgTitle}
                onChange={(e) => setImgTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
              />
              <select
                value={imgCategory}
                onChange={(e) => setImgCategory(e.target.value as GalleryPhoto['category'])}
                className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
              >
                <option value="Villa 01 • Exterior">Villa 01 • Exterior</option>
                <option value="Villa 01 • Balcony Room">Villa 01 • Balcony Room</option>
                <option value="Villa 01 • Without Balcony">Villa 01 • Without Balcony</option>
                <option value="Villa 01 • Washroom & Stairs">Villa 01 • Washroom &amp; Stairs</option>
                <option value="Villa 02 • Exterior">Villa 02 • Exterior</option>
                <option value="Villa 02 • Room 01">Villa 02 • Room 01</option>
                <option value="Villa 02 • Room 02">Villa 02 • Room 02</option>
                <option value="Villa 02 • Living & Kitchen">Villa 02 • Living &amp; Kitchen</option>
                <option value="Villa 02 • Washroom">Villa 02 • Washroom</option>
                <option value="Guest Selfies & Moments">Guest Selfies &amp; Moments</option>
              </select>
              <button
                type="submit"
                disabled={!imgPreview || !imgTitle.trim()}
                className="w-full cursor-pointer rounded-full bg-[#13311A] py-3 text-xs font-bold uppercase tracking-wider text-[#F8F5EC] disabled:opacity-50"
              >
                Publish to Gallery
              </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
              {galleryPhotos.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-[#DCE3D6] bg-white"
                >
                  <img src={p.src} alt={p.title} className="aspect-[4/3] w-full object-cover" />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#13311A]">{p.title}</p>
                      <p className="text-[10px] text-[#4E5B50]">
                        {p.category} • {p.uploadedBy}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGalleryPhoto(p.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-[#4E5B50] hover:bg-red-50 hover:text-red-700"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS MANAGER */}
        {activeTab === 'reviews' && (
          <div className="mt-8 space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#D9921E]">
                      {'★'.repeat(rev.rating)} • {rev.villaStayed} • {rev.date}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#13311A]">
                      {rev.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5B50]">{rev.comment}</p>
                    <p className="mt-2 text-xs font-semibold text-[#13311A]">
                      — {rev.guestName} ({rev.location})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteReview(rev.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex gap-2 border-t border-[#DCE3D6] pt-4">
                  <input
                    type="text"
                    placeholder="Write an owner reply to this guest..."
                    value={replyDrafts[rev.id] ?? rev.ownerReply ?? ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    className="flex-1 rounded-xl border border-[#DCE3D6] px-3.5 py-2 text-xs outline-none focus:border-[#13311A]"
                  />
                  <button
                    type="button"
                    onClick={() => replyToReview(rev.id, replyDrafts[rev.id] ?? rev.ownerReply ?? '')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#13311A] px-4 py-2 text-xs font-semibold text-[#F8F5EC]"
                  >
                    <MessageSquareReply className="h-3.5 w-3.5 text-[#F0B43C]" />
                    Save Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: RESORT SETTINGS */}
        {activeTab === 'settings' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#DCE3D6] bg-white p-7 lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold text-[#13311A]">
                Resort Contact, Map &amp; Coordinates
              </h2>
              <p className="mt-1 text-xs text-[#4E5B50]">
                Changes update your WhatsApp booking buttons, E-Bill footer, Google Map pin, and
                SEO/GEO structured data live.
              </p>

              {settingsSaved && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#E6EFE3] px-4 py-2.5 text-xs font-semibold text-[#13311A]">
                  <CheckCircle2 className="h-4 w-4 text-[#2E6B38]" />
                  Settings saved!
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                      WhatsApp Number (with 94)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) => updateSettings({ whatsappNumber: e.target.value })}
                      className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                      Display Phone
                    </label>
                    <input
                      type="text"
                      value={settings.phoneDisplay}
                      onChange={(e) => updateSettings({ phoneDisplay: e.target.value })}
                      className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => updateSettings({ email: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Full Resort Address
                  </label>
                  <input
                    type="text"
                    value={settings.locationAddress}
                    onChange={(e) => updateSettings({ locationAddress: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                    Google Maps Share Link
                  </label>
                  <input
                    type="url"
                    value={settings.googleMapsUrl}
                    onChange={(e) => updateSettings({ googleMapsUrl: e.target.value })}
                    className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                      GPS Latitude
                    </label>
                    <input
                      type="number"
                      step="0.0000001"
                      value={settings.latitude}
                      onChange={(e) =>
                        updateSettings({
                          latitude: Number(e.target.value) || RESORT_CONFIG.latitude,
                          googleMapsEmbedUrl: '',
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                      GPS Longitude
                    </label>
                    <input
                      type="number"
                      step="0.0000001"
                      value={settings.longitude}
                      onChange={(e) =>
                        updateSettings({
                          longitude: Number(e.target.value) || RESORT_CONFIG.longitude,
                          googleMapsEmbedUrl: '',
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSettingsSaved(true)
                    setTimeout(() => setSettingsSaved(false), 2500)
                  }}
                  className="cursor-pointer rounded-full bg-[#13311A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#F8F5EC]"
                >
                  Save Settings
                </button>
              </div>
            </div>

            {/* Secure Passcode Rotation Card */}
            <form
              onSubmit={handleChangePasscode}
              className="space-y-4 self-start rounded-3xl border border-[#DCE3D6] bg-white p-7 lg:col-span-5"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6EFE3] text-[#13311A]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#13311A]">
                    Change Owner Passcode
                  </h2>
                  <p className="text-xs text-[#4E5B50]">Stored securely as a SHA-256 hash.</p>
                </div>
              </div>

              {passcodeMessage && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                    passcodeMessage.type === 'ok'
                      ? 'bg-[#E6EFE3] text-[#13311A]'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {passcodeMessage.text}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Current Passcode
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPasscode}
                  onChange={(e) => setCurrentPasscode(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  New Passcode (6+ characters)
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={nextPasscode}
                  onChange={(e) => setNextPasscode(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4E5B50]">
                  Confirm New Passcode
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmNextPasscode}
                  onChange={(e) => setConfirmNextPasscode(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE3D6] px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#13311A] py-3 text-xs font-bold uppercase tracking-wider text-[#F8F5EC] hover:bg-[#1D4A27]"
              >
                Update Passcode
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
