import { useMemo, useState } from 'react'
import { CalendarCheck2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { useResort } from '../context/ResortContext'
import { getT } from '../data/translations'

interface AvailabilityCalendarProps {
  onSelectRange?: (checkIn: string, checkOut: string, villaFilter: 'all' | 'villa1' | 'villa2') => void
  compact?: boolean
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toYmd(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

export function AvailabilityCalendar({ onSelectRange, compact = false }: AvailabilityCalendarProps) {
  const { isDateBookedFor, bookings, lang } = useResort()
  const t = getT(lang)
  const [viewDate, setViewDate] = useState(() => new Date(2026, 11, 1)) // Dec 2026
  const [villaFilter, setVillaFilter] = useState<'all' | 'villa1' | 'villa2'>('all')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()

  const monthLabel = viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: Array<{ day: number | null; ymd?: string }> = []
    for (let i = 0; i < firstDayOfWeek; i++) cells.push({ day: null })
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, ymd: toYmd(year, month, d) })
    }
    return cells
  }, [year, month])

  const activeBookingsInMonth = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`
    return bookings.filter(
      (b) =>
        b.status !== 'cancelled' &&
        (b.checkIn.startsWith(monthPrefix) || b.checkOut.startsWith(monthPrefix)),
    )
  }, [bookings, year, month])

  const handleDayClick = (ymd: string, blocked: boolean) => {
    if (blocked) return
    if (!startDate || (startDate && endDate)) {
      setStartDate(ymd)
      setEndDate('')
    } else if (ymd > startDate) {
      setEndDate(ymd)
    } else {
      setStartDate(ymd)
      setEndDate('')
    }
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#DCE3D6] bg-white shadow-[0_14px_45px_rgba(19,49,26,0.06)]">
      {/* Calendar Header */}
      <div className="mango-canopy-bg flex flex-col justify-between gap-4 p-5 text-[#F8F5EC] sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F0B43C]">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            {t.calendar.badge}
          </span>
          <h3 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{monthLabel}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Pills */}
          <div className="inline-flex rounded-full bg-[#0E2413]/70 p-1 text-xs">
            {(
              [
                ['all', t.calendar.allVillas],
                ['villa1', t.calendar.villa1],
                ['villa2', t.calendar.villa2],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setVillaFilter(val)}
                className={`cursor-pointer rounded-full px-3 py-1.5 font-medium transition ${
                  villaFilter === val
                    ? 'bg-[#F0B43C] text-[#13311A]'
                    : 'text-[#F8F5EC]/80 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F8F5EC]/25 hover:bg-[#F8F5EC]/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#F8F5EC]/25 hover:bg-[#F8F5EC]/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Legend */}
        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4E5B50]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-[#2E6B38]/40 bg-[#E6EFE3]" />
            {t.calendar.available}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#D9921E]" />
            {t.calendar.partial}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#C44536]" />
            {t.calendar.booked}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#13311A]" />
            {t.calendar.selection}
          </span>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#4E5B50]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1.5">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.ymd) {
              return <div key={`empty-${idx}`} className="aspect-square" />
            }

            const status = isDateBookedFor(cell.ymd, villaFilter)
            const fullyBooked =
              villaFilter === 'villa1'
                ? status.villa1Booked
                : villaFilter === 'villa2'
                  ? status.villa2Booked
                  : status.villa1Booked && status.villa2Booked

            const partialBooked =
              villaFilter === 'all' &&
              ((status.villa1Booked && !status.villa2Booked) ||
                (!status.villa1Booked && status.villa2Booked))

            const isSelected =
              cell.ymd === startDate ||
              cell.ymd === endDate ||
              (startDate && endDate && cell.ymd > startDate && cell.ymd < endDate)

            let tileStyle =
              'border-[#DCE3D6] bg-[#F8F5EC]/70 text-[#13311A] hover:border-[#2E6B38] hover:bg-[#E6EFE3]'
            let tagText = ''

            if (fullyBooked) {
              tileStyle = 'cursor-not-allowed border-[#C44536]/30 bg-[#C44536]/12 text-[#9E2B1E]'
              tagText = 'Booked'
            } else if (isSelected) {
              tileStyle = 'border-[#13311A] bg-[#13311A] text-[#F8F5EC] shadow-sm'
              tagText = cell.ymd === startDate ? 'In' : cell.ymd === endDate ? 'Out' : 'Stay'
            } else if (partialBooked) {
              tileStyle =
                'border-[#D9921E]/40 bg-[#FBF1D9] text-[#7D4F09] hover:border-[#D9921E]'
              tagText = status.villa1Booked ? 'V2 Free' : 'V1 Free'
            }

            return (
              <button
                key={cell.ymd}
                type="button"
                disabled={fullyBooked}
                onClick={() => handleDayClick(cell.ymd!, fullyBooked)}
                className={`relative flex flex-col items-center justify-center rounded-xl border p-1 transition ${
                  compact ? 'h-11' : 'h-12 sm:h-16'
                } ${tileStyle}`}
              >
                <span className="text-xs font-semibold sm:text-sm">{cell.day}</span>
                {tagText && (
                  <>
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full sm:hidden ${
                        fullyBooked
                          ? 'bg-[#C44536]'
                          : isSelected
                            ? 'bg-[#F0B43C]'
                            : 'bg-[#D9921E]'
                      }`}
                    />
                    <span className="mt-0.5 hidden text-[9px] font-bold uppercase tracking-tight sm:block">
                      {tagText}
                    </span>
                  </>
                )}
              </button>
            )
          })}
        </div>

        {/* Selection Bar */}
        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl bg-[#F8F5EC] p-4 sm:flex-row sm:items-center">
          <div className="text-xs text-[#4E5B50]">
            {startDate && endDate ? (
              <p className="font-semibold text-[#13311A]">
                Selected: <span className="text-[#2E6B38]">{startDate}</span> →{' '}
                <span className="text-[#2E6B38]">{endDate}</span>
              </p>
            ) : startDate ? (
              <p className="font-medium text-[#13311A]">
                Check-in: <span className="text-[#2E6B38]">{startDate}</span> — now click a
                check-out date.
              </p>
            ) : (
              <p>
                Click any available date on the calendar to pick your stay window. (
                {activeBookingsInMonth.length} active reservation
                {activeBookingsInMonth.length === 1 ? '' : 's'} this month)
              </p>
            )}
          </div>

          {onSelectRange && (
            <button
              type="button"
              onClick={() => onSelectRange(startDate, endDate, villaFilter)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#13311A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F8F5EC] transition hover:bg-[#1D4A27]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F0B43C]" />
              {startDate && endDate ? t.calendar.bookSelected : t.calendar.requestDates}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
