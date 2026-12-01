'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { mockHeroBanners } from '@/services/mockData';
import { ChevronRight, ChevronLeft, ArrowRight, ArrowLeft } from 'lucide-react';

export default function HeroCarousel() {
  const { locale, dir } = useLanguage();
  const [current, setCurrent] = useState(0);
  // Hidden slides sit in the viewport (opacity-0), so native lazy-loading would fetch every banner up front.
  // Only load slides that have been shown, plus the next one shortly before it can appear.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));

  useEffect(() => {
    setLoaded((prev) => (prev.has(current) ? prev : new Set(prev).add(current)));
    const next = (current + 1) % mockHeroBanners.length;
    const preload = setTimeout(() => {
      setLoaded((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
    }, 2500);
    return () => clearTimeout(preload);
  }, [current]);

  // Auto slide every 5.5s, paused when tab is inactive to avoid background CPU & rendering
  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCurrent((prev) => (prev + 1) % mockHeroBanners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? mockHeroBanners.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % mockHeroBanners.length);
  };

  return (
    <div className="relative w-full overflow-hidden bg-slate-900 group">
      {/* Slide Image Container */}
      <div className="relative w-full h-[260px] sm:h-[340px] md:h-[420px] lg:h-[480px]">
        {mockHeroBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Banner Image with LCP priority on first slide */}
            <div className="relative w-full h-full">
              {loaded.has(index) && (
                <img
                  src={banner.image}
                  alt={banner.title[locale]}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className="w-full h-full object-cover object-center"
                />
              )}
              {/* Soft Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-petrol-950/70 via-transparent to-transparent md:bg-gradient-to-r md:from-petrol-950/80 md:via-petrol-900/30 md:to-transparent" />
            </div>

            {/* Slide Text Content */}
            <div className="absolute inset-0 flex items-center z-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-xl text-white space-y-3 sm:space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-sky-500/90 text-white backdrop-blur-sm shadow-sm">
                    {banner.tag[locale]}
                  </span>

                  <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight drop-shadow-sm">
                    {banner.title[locale]}
                  </h1>

                  <p className="text-xs sm:text-sm md:text-base text-slate-200 line-clamp-2 drop-shadow">
                    {banner.subtitle[locale]}
                  </p>

                  <div className="pt-2">
                    <Link
                      href={banner.link}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-petrol-950 font-black text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
                    >
                      <span>تصفح الأجهزة والعروض</span>
                      {dir === 'rtl' ? (
                        <ArrowLeft className="w-4 h-4 text-petrol-950" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-petrol-950" />
                      )}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Nav Arrows */}
      <button
        type="button"
        onClick={prevSlide}
        className="absolute top-1/2 -translate-y-1/2 start-3 z-30 p-2.5 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
        aria-label="Previous slide"
      >
        <ChevronRight className="w-5 h-5 rtl:rotate-180" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        className="absolute top-1/2 -translate-y-1/2 end-3 z-30 p-2.5 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
        aria-label="Next slide"
      >
        <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 start-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {mockHeroBanners.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrent(index)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              index === current ? 'w-8 bg-amber-400' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
