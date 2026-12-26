import { useState } from 'react'
import { ChevronDown, MapPin, ShieldCheck } from 'lucide-react'
import { useResort } from '../context/ResortContext'

const FAQS = [
  {
    qEn: 'What makes Aba Sewana one of the best family hotels & villas in Anuradhapura?',
    qSi: 'අනුරාධපුරයේ පවුල් සඳහා හොඳම හෝටලයක් සහ විලා නවාතැනක් ලෙස අඹ සෙවණ විශේෂ වන්නේ ඇයි?',
    aEn: 'Aba Sewana Family Resort offers two private air-conditioned villas shaded by mature mango trees in Anuradhapura—combining hotel comfort with the space of a holiday bungalow for up to 25 guests, complete kitchens, hot water, sound speakers, and free parking for vans and coaches.',
    aSi: 'සිසිල් අඹ සෙවණ යට පිහිටි සම්පූර්ණයෙන් වායුසමීකරණය කළ පෞද්ගලික විලා දෙකක්, අමුත්තන් 25 දෙනෙකු දක්වා නවාතැන්, අංගසම්පූර්ණ මුළුතැන්ගෙවල්, උණු වතුර, සවුන්ඩ් ස්පීකර් සහ වෑන්/බස් රථ සඳහා විශාල නොමිලේ රථ ගාලක් අඹ සෙවණේ ඇත.',
  },
  {
    qEn: 'How much are AC rooms and full villas in Anuradhapura at Aba Sewana?',
    qSi: 'අනුරාධපුර අඹ සෙවණේ AC කාමර සහ සම්පූර්ණ විලා ගාස්තු කොපමණද?',
    aEn: 'In Villa 02, individual AC rooms are LKR 4,000/night and the full cottage (up to 10 guests) is LKR 8,000/night. In Villa 01, the Garden AC room is LKR 7,000/night, the Balcony AC room is LKR 8,000/night, and the full 2-story villa (up to 15 guests) is LKR 15,000/night. Both villas combined are LKR 23,000/night.',
    aSi: 'විලා 02 හි තනි AC කාමරයක් රු. 4,000/- ක් සහ සම්පූර්ණ විලාව (අමුත්තන් 10 දක්වා) රු. 8,000/- කි. විලා 01 හි බැල්කනි නොමැති කාමරය රු. 7,000/- ක්, බැල්කනි කාමරය රු. 8,000/- ක් සහ සම්පූර්ණ විලාව (අමුත්තන් 15 දක්වා) රු. 15,000/- කි.',
  },
  {
    qEn: 'Can families & pilgrimage groups cook their own meals?',
    qSi: 'පවුල් සහ වන්දනා කණ්ඩායම්වලට තමන්ගේම ආහාර පිස ගත හැකිද?',
    aEn: 'Yes. Both villas include self-catering kitchens equipped with gas cookers and rice cookers. Villa 01 also includes a refrigerator for storing groceries, while Villa 02 includes an in-villa washing machine and hot-water heater.',
    aSi: 'ඔව්. විලා දෙකෙහිම ගෑස් ලිප් සහ රයිස් කුකර් සහිත මුළුතැන්ගෙවල් ඇත. විලා 01 හි ශීතකරණයක්ද, විලා 02 හි රෙදි සෝදන යන්ත්‍රයක්ද ඇතුළත් වේ.',
  },
  {
    qEn: 'Is there large private parking for HiAce vans and pilgrimage buses?',
    qSi: 'වෑන් රථ සහ වන්දනා බස් රථ සඳහා විශාල ආරක්ෂිත රථ ගාලක් තිබේද?',
    aEn: 'Yes. Aba Sewana sits on a wide, fenced mango-tree compound in Anuradhapura with generous complimentary on-site parking for multiple cars, family vans, and tour coaches.',
    aSi: 'ඔව්. කාර්, පවුලේ වෑන් රථ සහ සංචාරක බස් රථ කිහිපයක්ම පහසුවෙන් නැවැත්විය හැකි පුළුල් ආරක්ෂිත රථ ගාලක් නොමිලේ ලබා දේ.',
  },
  {
    qEn: 'Is Aba Sewana convenient for visiting Anuradhapura Sacred City, Sri Maha Bodhi & Ruwanwelisaya?',
    qSi: 'අනුරාධපුර පූජා නගරය, ශ්‍රී මහා බෝධිය සහ රුවන්වැලිසෑය වන්දනා කිරීමට පහසුද?',
    aEn: 'Yes. Located in peaceful Anuradhapura surroundings, Aba Sewana is an ideal family base for visiting Jaya Sri Maha Bodhi, Ruwanwelisaya, Abhayagiriya, and Mihintale—letting your group return to cool AC rooms and quiet greenery after sightseeing.',
    aSi: 'ඔව්. ජය ශ්‍රී මහා බෝධිය, රුවන්වැලිසෑය, අභයගිරිය සහ මිහින්තලේ වන්දනා කර නිදහස් සිසිල් AC කාමරවල විවේක ගැනීමට අඹ සෙවණ ඉතා පහසු නවාතැනකි.',
  },
]

export function AnuradhapuraFaqSection() {
  const { lang } = useResort()
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section
      aria-labelledby="anuradhapura-faq-heading"
      className="border-t border-[#DCE3D6] bg-[#F8F5EC] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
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
          {FAQS.map((item, idx) => {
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
