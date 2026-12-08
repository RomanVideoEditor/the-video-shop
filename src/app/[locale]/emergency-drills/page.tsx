import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import BreadcrumbSchema from "@/components/BreadcrumbSchema";
import { buildAlternates } from "@/app/[locale]/layout";
import VideoGallery from "./VideoGallery";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isHe = locale === "he";
  const title = isHe
    ? "תיעוד תרגיל חירום | סרטי בטיחות לחברות ומפעלים | videoshop"
    : "Emergency Drill Documentation | Safety Films for Companies & Plants | videoshop";
  const desc = isHe
    ? "מצלמים תרגיל חירום והופכים אותו לסרט של כ-5 דקות. הדרכה לעובדים, תיעוד לרגולטור, הפצה פנימית. ניסיון עם Intel ואשטרום."
    : "We film your emergency drill and turn it into a ~5-minute film. Employee training, regulatory documentation, internal distribution. Experience with Intel and Ashtrom.";
  return {
    title,
    description: desc,
    keywords: isHe
      ? ["תרגיל חירום", "סרט בטיחות", "תיעוד חירום", "הדרכת בטיחות", "ISO 45001", "ממוני בטיחות", "וידאו חירום לחברות"]
      : ["emergency drill video", "safety film", "emergency documentation", "safety training video", "ISO 45001", "corporate safety film israel"],
    alternates: buildAlternates(locale, "emergency-drills"),
    openGraph: { title, description: desc },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

const galleryVideos = [
  { id: "jAU89DS0oig", titleHe: "Intel IDC חיפה — תרגיל חירום 2025", titleEn: "Intel IDC Haifa — Emergency Drill 2025" },
  { id: "d2Bckns6JTA", titleHe: "Intel Fab 28 — גרסה קולנועית", titleEn: "Intel Fab 28 — Cinematic Version" },
  { id: "5xgYA0j6Nio", titleHe: "Intel Fab 28 — גרסה דוקומנטרית", titleEn: "Intel Fab 28 — Documentary Version" },
  { id: "qP7UPAE99nc", titleHe: "אשטרום — נהלי פינוי ושריפה", titleEn: "Ashtrom — Fire Evacuation Procedures" },
  { id: "eN72RTDtaoI", titleHe: "אשטרום — טילים, רעידת אדמה, התקף לב", titleEn: "Ashtrom — Missiles, Earthquake & Heart Attack" },
];

export default async function EmergencyDrillsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isHe = locale === "he";

  const reasons = isHe
    ? [
        { icon: "🎓", title: "הדרכה לעובדים חדשים", body: "סרט אחד מחליף ימי הדרכה. עובדים חדשים צופים פעם אחת ומבינים את הנהלים." },
        { icon: "📋", title: "תיעוד לרגולטור ו-ISO 45001", body: "הוכחה מתועדת שהתרגיל בוצע, עם timestamps ותוצרים שמוגשים בביקורת." },
        { icon: "🏭", title: "הפצה פנימית בכל האתרים", body: "שלחו קישור לכל האתרים, הסניפים והמחלקות — בלי לעצור ייצור שוב." },
        { icon: "🏆", title: "תדמית וגיוס עובדים", body: "ארגון שמוכיח מוכנות שיא ברמה בינלאומית מושך עובדים ומחזק מנהיגות בטיחות." },
      ]
    : [
        { icon: "🎓", title: "Employee Training", body: "One film replaces days of training. New employees watch once and understand the procedures." },
        { icon: "📋", title: "Regulatory & ISO 45001 Documentation", body: "Documented proof that the drill was conducted, with timestamps and deliverables ready for audit." },
        { icon: "🏭", title: "Internal Distribution Across All Sites", body: "Send a link to every site, branch, and department — without stopping production again." },
        { icon: "🏆", title: "Brand & Recruitment", body: "An organization proving international-standard readiness attracts employees and reinforces safety leadership." },
      ];

  const steps = isHe
    ? [
        { num: "01", title: "פגישת תכנון עם צוות הבטיחות", body: "מיפוי הזירות, לוח הזמנים, מגבלות הגישה, וסגנון הסרט. לרוב שיחה אחת של שעה מספיקה." },
        { num: "02", title: "צילום התרגיל — כמה מצלמות ורחפן", body: "מגיעים עם 2-4 מצלמאים לזירות שונות. צילום רחפן כשמותר. לא מפריעים לתרגיל." },
        { num: "03", title: "עריכה לסרט של כ-5 דקות + גרסאות קצרות", body: "הסרט הראשי, גרסה קצרה לשיתוף פנימי, וכתוביות — מוכן תוך 2-3 שבועות." },
      ]
    : [
        { num: "01", title: "Planning Meeting with the Safety Team", body: "Mapping zones, timeline, access restrictions, and film style. Usually one hour is enough." },
        { num: "02", title: "Filming the Drill — Multiple Cameras & Drone", body: "We arrive with 2-4 camera operators across different zones. Drone footage where permitted. We don't disrupt the drill." },
        { num: "03", title: "Edit to a ~5-Minute Film + Short Versions", body: "The main film, a short version for internal distribution, and subtitles — delivered within 2-3 weeks." },
      ];

  return (
    <>
      <BreadcrumbSchema
        locale={locale}
        crumbs={[
          { name: isHe ? "שירותים" : "Services", path: "/services" },
          { name: isHe ? "תיעוד תרגיל חירום" : "Emergency Drill Documentation", path: "/emergency-drills" },
        ]}
      />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 bg-[#111] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-[0.10]"
          style={{ background: "radial-gradient(circle, #FFD000 0%, transparent 70%)" }}
        />
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-block mb-6">
            <span className="text-xs font-semibold tracking-[0.3em] bg-[#FFD000] text-[#111] uppercase px-4 py-2 rounded-full">
              {isHe ? "בטיחות וחירום" : "Safety & Emergency"}
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
            {isHe
              ? "תרגיל חירום שלא צולם — לא קרה."
              : "An emergency drill that wasn't filmed — didn't happen."}
          </h1>
          <p className="text-xl text-[#FFD000] font-medium max-w-2xl leading-relaxed">
            {isHe
              ? "מצלמים את התרגיל שלכם ומפיקים ממנו סרט של כ-5 דקות — להדרכה, לרגולטור, ולהפצה פנימית בכל האתרים."
              : "We film your drill and produce a ~5-minute film — for training, regulators, and internal distribution across all your sites."}
          </p>
        </div>
      </section>

      {/* Main video */}
      <section className="py-16 px-6 bg-[#111]">
        <div className="max-w-4xl mx-auto">
          <p className="text-[#aaa] text-sm font-semibold uppercase tracking-widest mb-4">
            {isHe ? "Intel Fab 28 קרית גת — תרגיל חירום 2025" : "Intel Fab 28 Kiryat Gat — Emergency Drill 2025"}
          </p>
          <div className="aspect-video rounded-2xl overflow-hidden">
            <iframe
              src="https://www.youtube.com/embed/coZNfEng59g"
              title={isHe ? "Intel Fab 28 — תרגיל חירום 2025" : "Intel Fab 28 — Emergency Drill 2025"}
              allow="fullscreen"
              allowFullScreen
              loading="lazy"
              className="w-full h-full"
            />
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-20 px-6 bg-[#0d0d0d]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-10 reveal">
            {isHe ? "עוד פרויקטים" : "More projects"}
          </h2>
          <VideoGallery videos={galleryVideos} isHe={isHe} />
        </div>
      </section>

      {/* 4 reasons */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-black text-[#111] mb-12 reveal">
            {isHe ? "למה לתעד את התרגיל?" : "Why document the drill?"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 stagger">
            {reasons.map((r) => (
              <div key={r.title} className="p-6 border border-gray-200 rounded-xl hover:border-[#FFD000]/40 transition-colors reveal">
                <div className="text-3xl mb-3">{r.icon}</div>
                <h3 className="text-lg font-bold text-[#111] mb-2">{r.title}</h3>
                <p className="text-[#555] leading-relaxed text-sm">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-6 bg-[#FFD000]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {(isHe
            ? [
                { value: "5+", label: "תרגילי ענק מתועדים" },
                { value: "2-4", label: "מצלמאים בו-זמנית" },
                { value: "~5", label: "דקות הסרט הסופי" },
                { value: "2-3", label: "שבועות עד אספקה" },
              ]
            : [
                { value: "5+", label: "Large-scale drills documented" },
                { value: "2-4", label: "Simultaneous camera operators" },
                { value: "~5", label: "Minutes in the final film" },
                { value: "2-3", label: "Weeks to delivery" },
              ]
          ).map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-black text-[#111]">{s.value}</p>
              <p className="text-sm font-semibold text-[#111]/70 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 steps */}
      <section className="py-24 px-6 bg-[#111]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-12 reveal">
            {isHe ? "איך זה עובד" : "How it works"}
          </h2>
          <div className="flex flex-col gap-8">
            {steps.map((step) => (
              <div key={step.num} className="flex gap-6 items-start reveal">
                <div className="shrink-0 w-14 h-14 rounded-full bg-[#FFD000] flex items-center justify-center">
                  <span className="text-[#111] font-black text-lg">{step.num}</span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg mb-1">{step.title}</h3>
                  <p className="text-[#aaa] leading-relaxed">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client logos */}
      <section className="py-16 px-6 bg-white border-y border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-[#aaa] uppercase mb-8">
            {isHe ? "עבדנו עם" : "We worked with"}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/intel.webp" alt="Intel" className="h-8 opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" style={{ maxWidth: 70 }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/ashtrom.webp" alt="Ashtrom" className="h-8 opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" style={{ maxWidth: 110 }} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-[#111] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-32 rounded-full opacity-[0.05]"
          style={{ background: "radial-gradient(ellipse, #FFD000 0%, transparent 70%)" }}
        />
        <div className="max-w-3xl mx-auto text-center relative z-10 reveal">
          <h2 className="text-3xl font-bold text-white mb-4">
            {isHe ? "יש לכם תרגיל בקרוב?" : "Got a drill coming up?"}
          </h2>
          <p className="text-[#aaa] mb-10">
            {isHe
              ? "בואו נדבר — ספרו לנו את התאריך, המיקום והיקף התרגיל, ונחזיר הצעה תוך 24 שעות."
              : "Let's talk — tell us the date, location, and drill scope, and we'll come back with a proposal within 24 hours."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://wa.me/972544545314"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-bold px-10 py-5 rounded-full hover:bg-[#1ebe5d] transition-colors text-lg"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              WhatsApp
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-[#f5f5f0]/20 text-white font-medium px-10 py-5 rounded-full hover:border-[#FFD000] hover:text-[#FFD000] transition-colors text-lg"
            >
              {isHe ? "טופס צור קשר" : "Contact form"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
