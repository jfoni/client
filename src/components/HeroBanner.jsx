"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SLIDES = [
  {
    id: 1,
    tagline: "Discover & Buy Original Art",
    subtitle:
      "Connect directly with emerging artists and bring authentic paintings, digital art, and sculptures into your space.",
    ctaText: "Browse Artworks",
    ctaHref: "/artworks",
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1600&q=80",
    label: "Curated Collection",
  },
  {
    id: 2,
    tagline: "Collect Digital Masterpieces",
    subtitle:
      "Explore limited-edition digital creations crafted by talented independent artists around the globe.",
    ctaText: "Explore Digital Art",
    ctaHref: "/artworks?category=Digital%20Art",
    image:
      "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1600&q=80",
    label: "Digital Art",
  },
  {
    id: 3,
    tagline: "Support Independent Artists",
    subtitle:
      "Every purchase empowers a creator directly. Secure checkout, verified ownership, and effortless collection management.",
    ctaText: "Join as an Artist",
    ctaHref: "/register",
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1600&q=80",
    label: "Creator Spotlight",
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  };

  const slide = SLIDES[current];

  return (
    <section className="relative h-[70vh] min-h-[460px] w-full overflow-hidden rounded-3xl border border-[#484A36]/15 bg-[#1F2421]">
      {/* Background Image */}
      {SLIDES.map((item, idx) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={item.image}
            alt={item.tagline}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F2421]/85 via-[#1F2421]/55 to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center space-y-5 px-6 sm:px-12">
        <span className="w-fit rounded-full border border-[#FAF8F5]/30 bg-[#484A36]/80 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-[#FAF8F5]">
          {slide.label}
        </span>

        <h1 className="text-3xl font-semibold leading-tight text-[#FAF8F5] sm:text-5xl">
          {slide.tagline}
        </h1>

        <p className="text-sm leading-relaxed text-[#FAF8F5]/85 sm:text-base">
          {slide.subtitle}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={slide.ctaHref}
            className="rounded-lg bg-[#FAF8F5] px-5 py-2.5 text-sm font-medium text-[#1F2421] transition hover:bg-[#e2eaeb]"
          >
            {slide.ctaText}
          </Link>
          <Link
            href="/artworks"
            className="rounded-lg border border-[#FAF8F5]/50 px-5 py-2.5 text-sm font-medium text-[#FAF8F5] transition hover:bg-[#FAF8F5]/10"
          >
            Browse Artworks
          </Link>
        </div>
      </div>

      {/* Prev / Next Controls */}
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="rounded-full border border-[#FAF8F5]/40 bg-[#1F2421]/50 px-3 py-1.5 text-sm text-[#FAF8F5] backdrop-blur-sm transition hover:bg-[#484A36]"
        >
          ←
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="rounded-full border border-[#FAF8F5]/40 bg-[#1F2421]/50 px-3 py-1.5 text-sm text-[#FAF8F5] backdrop-blur-sm transition hover:bg-[#484A36]"
        >
          →
        </button>
      </div>

      {/* Dots Indicator */}
      <div className="absolute bottom-6 left-6 z-10 flex items-center gap-2 sm:left-12">
        {SLIDES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCurrent(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === current
                ? "w-8 bg-[#FAF8F5]"
                : "w-2 bg-[#FAF8F5]/45 hover:bg-[#FAF8F5]/75"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
