import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

interface LightboxModalProps {
  images: string[]
  title: string
  initialIndex?: number
  onClose: () => void
}

export function LightboxModal({ images, title, initialIndex = 0, onClose }: LightboxModalProps) {
  const [index, setIndex] = useState(initialIndex)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % images.length)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [images.length, onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0F1F12]/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex w-full items-center justify-between text-[#F8F5EC]">
          <div>
            <p className="font-display text-xl sm:text-2xl">{title}</p>
            <p className="text-xs text-[#F8F5EC]/70">
              Photo {index + 1} of {images.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F8F5EC]/25 text-[#F8F5EC] transition hover:bg-[#F8F5EC]/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[#F8F5EC]/15 bg-black">
          <img
            src={images[index]}
            alt={`${title} — photo ${index + 1}`}
            className="max-h-[75vh] w-full object-contain"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
                aria-label="Previous photo"
                className="absolute left-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#13311A]/85 text-[#F8F5EC] backdrop-blur-sm transition hover:bg-[#13311A]"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % images.length)}
                aria-label="Next photo"
                className="absolute right-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#13311A]/85 text-[#F8F5EC] backdrop-blur-sm transition hover:bg-[#13311A]"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-4 flex max-w-full gap-2 overflow-x-auto pb-1">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                  i === index
                    ? 'border-[#F0B43C] opacity-100'
                    : 'border-transparent opacity-55 hover:opacity-90'
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
