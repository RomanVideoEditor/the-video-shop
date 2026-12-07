"use client";
import { useState, useEffect, useCallback } from "react";
import { portfolioVideos, ytThumb } from "@/lib/videos";
import Image from "next/image";

const CATEGORY_LABELS: Record<string, { he: string; en: string }> = {
  hightech:   { he: "הייטק & טכנולוגיה",  en: "Hightech & Technology" },
  recruitment:{ he: "גיוס & מעסיק",        en: "Recruitment & Employer Branding" },
  commercial: { he: "מסחרי & פרסומות",     en: "Commercial & Advertising" },
  product:    { he: "סרטי מוצר",           en: "Product Films" },
  ai:         { he: "AI & אנימציה",         en: "AI & Animation" },
  realestate: { he: 'נדל"ן',               en: "Real Estate" },
  creative:   { he: "קריאייטיב",           en: "Creative" },
};

const CATEGORY_ORDER = ["hightech","recruitment","commercial","product","ai","realestate","creative"];

function isValidId(id: string | undefined) {
  return id && !id.startsWith("TODO_");
}

// Flat list of all playable videos in order
const playableVideos = portfolioVideos.filter(v => isValidId(v.youtubeId));

export default function LibraryPage() {
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [lang, setLang] = useState<"en" | "he">("en");

  const isHe = lang === "he";

  const openModal = (videoId: string) => {
    const idx = playableVideos.findIndex(v => v.id === videoId);
    if (idx !== -1) setModalIndex(idx);
  };

  const closeModal = useCallback(() => setModalIndex(null), []);

  const prev = useCallback(() => {
    setModalIndex(i => i !== null ? (i - 1 + playableVideos.length) % playableVideos.length : null);
  }, []);

  const next = useCallback(() => {
    setModalIndex(i => i !== null ? (i + 1) % playableVideos.length : null);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (modalIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modalIndex, closeModal, prev, next]);

  const grouped = CATEGORY_ORDER.reduce<Record<string, typeof portfolioVideos>>((acc, cat) => {
    const vids = portfolioVideos.filter(v => v.category === cat);
    if (vids.length) acc[cat] = vids;
    return acc;
  }, {});

  const modalVideo = modalIndex !== null ? playableVideos[modalIndex] : null;

  return (
    <div className="min-h-screen bg-[#f5f5f3]" dir={isHe ? "rtl" : "ltr"}>

      {/* Video Modal */}
      {modalVideo && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
          onClick={closeModal}
        >
          {/* Prev arrow */}
          <button
            onClick={e => { e.stopPropagation(); prev(); }}
            className="absolute left-3 sm:left-6 text-white/70 hover:text-white transition-colors z-10 p-3"
            aria-label="Previous"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M18 4L8 14l10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Video container */}
          <div
            className="relative w-full max-w-4xl mx-14 sm:mx-20"
            onClick={e => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={closeModal}
              className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm flex items-center gap-1.5 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span className="text-xs">{isHe ? "סגור" : "Close"}</span>
            </button>

            {/* iframe */}
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-2xl">
              <iframe
                key={modalVideo.youtubeId}
                src={`https://www.youtube.com/embed/${modalVideo.youtubeId}?autoplay=1`}
                className="absolute inset-0 w-full h-full"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>

            {/* Title + counter */}
            <div className="mt-3 flex items-start justify-between gap-4">
              <p className="text-white/90 text-sm font-medium leading-snug line-clamp-2">
                {isHe ? modalVideo.titleHe : modalVideo.titleEn}
              </p>
              <span className="text-white/40 text-xs shrink-0">
                {modalIndex! + 1} / {playableVideos.length}
              </span>
            </div>
          </div>

          {/* Next arrow */}
          <button
            onClick={e => { e.stopPropagation(); next(); }}
            className="absolute right-3 sm:right-6 text-white/70 hover:text-white transition-colors z-10 p-3"
            aria-label="Next"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M10 4l10 10-10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#111] px-6 py-5 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <a href={`/${lang}`} className="text-white font-black text-lg tracking-tight hover:text-[#FFD000] transition-colors">
            videoshop
          </a>
          <span className="text-[#555] text-xs">·</span>
          <span className="text-[#888] text-xs tracking-widest uppercase">
            {isHe ? "ספריית עבודות" : "Work Library"}
          </span>
        </div>
        <button
          onClick={() => setLang(l => l === "en" ? "he" : "en")}
          className="flex items-center gap-1.5 text-xs text-[#888] border border-[#333] px-3 py-1.5 rounded hover:border-[#FFD000] hover:text-[#FFD000] transition-colors"
        >
          <span>{isHe ? "🇮🇱" : "🇺🇸"}</span>
          <span>{isHe ? "עברית" : "English"}</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <p className="text-[#777] text-sm mb-12 max-w-xl">
          {isHe
            ? "ספרייה מלאה של הפרויקטים שלנו — מחולקת לפי תחום. לחצו על תמונת הסרט לצפייה."
            : "Full library of our projects — organized by category. Click any thumbnail to watch."}
        </p>

        {Object.entries(grouped).map(([cat, vids]) => (
          <section key={cat} className="mb-16">
            <div className="flex items-center gap-3 mb-6 pb-3 border-b border-[#e0e0de]">
              <h2 className="text-base font-black text-[#111] tracking-tight">
                {CATEGORY_LABELS[cat]?.[lang] ?? cat}
              </h2>
              <span className="text-xs text-[#bbb]">{vids.length} films</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {vids.map(v => {
                const hasYoutube = isValidId(v.youtubeId);
                const thumb = hasYoutube ? ytThumb(v.youtubeId!) : null;
                const title = isHe ? v.titleHe : v.titleEn;

                return (
                  <div key={v.id} className="group">
                    <div
                      onClick={() => hasYoutube ? openModal(v.id) : undefined}
                      className={hasYoutube ? "cursor-pointer" : "cursor-default"}
                    >
                      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#ddd]">
                        {thumb ? (
                          <Image
                            src={thumb}
                            alt={title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                            onError={e => {
                              const img = e.currentTarget as HTMLImageElement;
                              if (v.youtubeId && img.src.includes("maxresdefault")) {
                                img.src = `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`;
                              }
                            }}
                          />
                        ) : (
                          <div className="absolute inset-0 bg-[#ccc] flex items-center justify-center">
                            <span className="text-[#aaa] text-[10px]">Coming soon</span>
                          </div>
                        )}
                        {hasYoutube && (
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <path d="M3 2l9 5-9 5V2z" fill="#111"/>
                              </svg>
                            </div>
                          </div>
                        )}
                        {v.client && (
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5">
                            <span className="text-white text-[10px] font-semibold tracking-wide">{v.client}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-[#333] leading-snug line-clamp-2 font-medium px-0.5">
                      {title}
                    </p>
                    {v.duration && (
                      <span className="text-[10px] text-[#bbb] px-0.5">{v.duration}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <p className="text-center text-xs text-[#ccc] mt-8 pb-4">
          videoshop · All rights reserved
        </p>
      </div>
    </div>
  );
}
