"use client";
import { useState } from "react";

interface Video {
  id: string;
  titleHe: string;
  titleEn: string;
}

export default function VideoGallery({ videos, isHe }: { videos: Video[]; isHe: boolean }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((v) => (
          <button
            key={v.id}
            onClick={() => setActiveId(v.id)}
            className="group relative aspect-video bg-[#222] rounded-xl overflow-hidden hover:ring-2 hover:ring-[#FFD000] transition-all duration-200 text-left"
            aria-label={isHe ? v.titleHe : v.titleEn}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`}
              alt={isHe ? v.titleHe : v.titleEn}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 bg-[#FFD000] rounded-full flex items-center justify-center opacity-90 group-hover:scale-110 transition-transform duration-200">
                <svg className="w-4 h-4 text-black ms-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-0 start-0 end-0 px-3 py-2 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-white text-xs font-semibold leading-snug">
                {isHe ? v.titleHe : v.titleEn}
              </p>
            </div>
          </button>
        ))}
      </div>

      {activeId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveId(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src={`https://www.youtube.com/embed/${activeId}?autoplay=1`}
              allow="autoplay; fullscreen"
              allowFullScreen
              className="w-full h-full rounded-xl"
            />
            <button
              onClick={() => setActiveId(null)}
              className="absolute -top-10 end-0 text-white hover:text-[#FFD000] transition-colors text-sm font-semibold"
            >
              {isHe ? "✕ סגור" : "✕ Close"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
