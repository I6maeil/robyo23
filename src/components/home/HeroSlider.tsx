'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface Slide {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  bgClass: string;
  imageUrl: string;
}

const SLIDES: Slide[] = [
  {
    eyebrow: 'Nouvelle Collection 2027',
    title: 'La mode famille, pensée pour le Maroc.',
    subtitle:
      'Matières légères, coupes intemporelles et prix justes en DH pour femme, homme et enfant.',
    ctaLabel: 'Découvrir les nouveautés',
    ctaHref: '/categorie/nouveautes',
    secondaryLabel: 'Rayon Femme',
    secondaryHref: '/categorie/femme',
    bgClass: 'from-brand-navy via-brand-navy to-[#2A3F5F]',
    imageUrl:
      'https://placehold.co/960x720/B85032/FAF8F4?text=PLACEHOLDER%0ACollection+Famille+ROBYO23',
  },
  {
    eyebrow: 'Sélection Soldes',
    title: 'Jusqu’à -40% sur vos essentiels.',
    subtitle:
      'Blazers, chinos, sandales et sacs du quotidien à prix réduits. Quantités limitées.',
    ctaLabel: 'Profiter des soldes',
    ctaHref: '/categorie/soldes',
    secondaryLabel: 'Voir les sacs',
    secondaryHref: '/categorie/sacs',
    bgClass: 'from-[#6B1D1F] via-brand-crimson to-[#8D3236]',
    imageUrl:
      'https://placehold.co/960x720/C2A15D/142033?text=PLACEHOLDER%0ASoldes+jusqu%27a+-40%25',
  },
  {
    eyebrow: 'Chaussures & Sacs',
    title: 'Finitions soignées pour chaque pas.',
    subtitle:
      'Baskets urbaines, bottines Chelsea et cabas spacieux avec paiement à la livraison partout au Maroc.',
    ctaLabel: 'Explorer Chaussures',
    ctaHref: '/categorie/chaussures',
    secondaryLabel: 'Explorer Sacs',
    secondaryHref: '/categorie/sacs',
    bgClass: 'from-[#3A4A35] via-brand-olive to-[#5D7354]',
    imageUrl:
      'https://placehold.co/960x720/EDE6DA/142033?text=PLACEHOLDER%0AChaussures+%26+Sacs',
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(id);
  }, [paused]);

  const slide = SLIDES[index];
  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <section
      aria-label="Sélection à la une"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6"
    >
      <div
        className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${slide.bgClass} text-white shadow-soft transition-colors duration-700`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[420px] sm:min-h-[480px] lg:min-h-[520px]">
          {/* Copy */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-center z-10">
            <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold uppercase tracking-widest mb-5">
              {slide.eyebrow}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight mb-4">
              {slide.title}
            </h1>
            <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed mb-8">
              {slide.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={slide.ctaHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-brand-navy font-bold text-sm hover:bg-brand-canvas transition active:scale-[0.98]"
              >
                {slide.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={slide.secondaryHref}
                className="inline-flex items-center px-5 py-3.5 rounded-full border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition"
              >
                {slide.secondaryLabel}
              </Link>
            </div>
          </div>

          {/* Visual */}
          <div className="lg:col-span-6 h-56 sm:h-72 lg:h-full relative p-4 pt-0 lg:p-6">
            <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl border border-white/15">
              <img
                src={slide.imageUrl}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Arrows */}
        <button
          type="button"
          aria-label="Diapositive précédente"
          onClick={prev}
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-xs items-center justify-center text-white transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Diapositive suivante"
          onClick={next}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-xs items-center justify-center text-white transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-7 lg:left-14 flex items-center gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.eyebrow}
              type="button"
              aria-label={`Aller à la diapositive ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
