import { useState } from 'react'
import { ChevronDown, MapPin, ShieldCheck } from 'lucide-react'
import { useResort } from '../context/ResortContext'
import { ANURADHAPURA_FAQS } from '../data/faqData'

export function AnuradhapuraFaqSection() {
  const { lang } = useResort()
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section
      aria-labelledby="anuradhapura-faq-heading"
      className="border-t border-[#DCE3D6] bg-[#F8F5EC] py-20 sm:py-24"
    >
      <div className="fluid-container">
        {/* Answer-First GEO Summary Block (Directly Quotable by Google AI Overviews, ChatGPT & Perplexity) */}
        <div className="rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-xs sm:p-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#D9921E]">
            <MapPin className="h-4 w-4 text-[#2E6B38]" />
            {lang === 'si'
              ? 'අනුරාධපුරය — සංචාරක සහ වන්දනා නවාතැන් තොරතුරු'
              : 'Hotel & Private Villas in Anuradhapura, Sri Lanka'}
          </span>
          <h2
            id="anuradhapura-faq-heading"
            className="mt-2 font-display text-3xl font-semibold text-[#13311A] sm:text-4xl"
          >
            {lang === 'si'
              ? 'අනුරාධපුර අඹ සෙවණ පිළිබඳ නිතර අසන ප්‍රශ්න'
              : 'Staying at Aba Sewana Family Resort, Anuradhapura'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4E5B50] sm:text-base">
            {lang === 'si'
              ? 'අඹ සෙවණ පවුලේ නිවාඩු නිකේතනය යනු අනුරාධපුරයේ පිහිටි ඉහළ ඇගයීමක් ලැබූ AC හෝටල් කාමර සහ පෞද්ගලික විලා නවාතැනකි. රු. 4,000 සිට AC කාමරද, අමුත්තන් 25 දක්වා සම්පූර්ණ විලා දෙකමද, මුළුතැන්ගෙවල්, උණු වතුර, ස්පීකර් සහ විශාල රථ ගාල සමඟින් වෙන්කරවා ගත හැකිය.'
              : 'Aba Sewana Family Resort is a top-rated family hotel and private AC villa stay in Anuradhapura, Sri Lanka. Offering individual AC rooms from LKR 4,000/night and two complete villas hosting up to 25 guests (LKR 8,000 & LKR 15,000/night), it combines self-catering kitchens, hot water, sound speakers, and free van/bus parking near Anuradhapura Sacred City.'}
          </p>

          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-[#13311A]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EFE3] px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2E6B38]" />
              Best Direct LKR Rates in Anuradhapura
            </span>
            <span className="rounded-full bg-[#FBF1D9] px-3 py-1 text-[#7D4F09]">
              Near Sacred City &amp; Sri Maha Bodhi
            </span>
            <span className="rounded-full bg-[#E6EFE3] px-3 py-1">
              Pilgrimage Van &amp; Bus Parking
            </span>
          </div>
        </div>

        {/* Interactive AEO FAQ Accordion */}
        <div className="mt-8 space-y-3">
          {ANURADHAPURA_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={item.qEn}
                className="overflow-hidden rounded-2xl border border-[#DCE3D6] bg-white transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-[#13311A] sm:text-base">
                    {lang === 'si' ? item.qSi : item.qEn}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#D9921E] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#DCE3D6]/70 px-5 py-4 text-sm leading-relaxed text-[#4E5B50]">
                    {lang === 'si' ? item.aSi : item.aEn}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
