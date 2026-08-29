import React, { useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconCrosshair, IconShieldCheck, IconFileText, IconSparkles } from './Icons';

interface PosterCard {
  id: string;
  tag: string;
  number: string;
  title: string;
  description: string;
  highlight: string;
  icon: React.ReactNode;
  sampleItems: { label: string; value: string; status?: 'pass' | 'info' }[];
}

const POSTER_CARDS: PosterCard[] = [
  {
    id: 'card-1',
    tag: 'LABEL',
    number: '01',
    title: 'SCAN ANY LABEL',
    description: 'Upload high-resolution package photos. PikAI reads the declarations verbatim.',
    highlight: 'Multimodal Vision Extraction',
    icon: <IconCrosshair size={18} className="text-blue-600" />,
    sampleItems: [
      { label: 'Commodity', value: 'Chocolate Biscuits', status: 'info' },
      { label: 'Net Quantity', value: '100 g', status: 'pass' },
      { label: 'Retail Price', value: '₹100.00 (Incl. Taxes)', status: 'pass' },
    ],
  },
  {
    id: 'card-2',
    tag: 'INSPECTION',
    number: '02',
    title: 'CHECK WHAT’S REQUIRED',
    description: 'Runs deterministic compliance rules for all 8 mandatory Legal Metrology declarations.',
    highlight: '8 Locked LMPC Checks',
    icon: <IconShieldCheck size={18} className="text-emerald-600" />,
    sampleItems: [
      { label: 'LMPC-001 (MRP)', value: 'Rule 6(1)(e)', status: 'pass' },
      { label: 'LMPC-002 (Net Qty)', value: 'Rule 6(1)(c)', status: 'pass' },
      { label: 'LMPC-005 (Care)', value: 'Rule 6(2)', status: 'pass' },
    ],
  },
  {
    id: 'card-3',
    tag: 'EVIDENCE',
    number: '03',
    title: 'SEE WHY IT PASSED',
    description: 'Inspect exact transcribed label evidence linked back to source photos.',
    highlight: 'Verifiable Proof Ledger',
    icon: <IconFileText size={18} className="text-blue-500" />,
    sampleItems: [
      { label: 'Fact Ref', value: 'ev-mrp-001', status: 'info' },
      { label: 'Source Photo', value: 'chocolate.jpg', status: 'info' },
      { label: 'Citation', value: 'LMPC-R6-1-e', status: 'pass' },
    ],
  },
  {
    id: 'card-4',
    tag: 'UNDERSTAND',
    number: '04',
    title: 'KNOW WHAT’S ON THE LABEL',
    description: 'Get a clear, deterministic inspection certificate with zero ambiguous hallucinations.',
    highlight: 'Zero-Guesswork Clarity',
    icon: <IconSparkles size={18} className="text-indigo-600" />,
    sampleItems: [
      { label: 'Overall Status', value: 'PASS', status: 'pass' },
      { label: 'Confidence', value: 'Deterministic', status: 'info' },
      { label: 'Decision', value: 'Compliant with Rule 6', status: 'pass' },
    ],
  },
];

export const PosterCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % POSTER_CARDS.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + POSTER_CARDS.length) % POSTER_CARDS.length);
  };

  return (
    <div className="w-full py-8 sm:py-12">
      {/* Section Header */}
      <div className="max-w-5xl mx-auto px-4 mb-6 sm:mb-8 flex items-center justify-between">
        <div className="text-left">
          <span className="text-[11px] font-mono tracking-widest uppercase text-blue-600 font-semibold block mb-1">
            INSPECTION POSTERS · 01 — 04
          </span>
          <h2 className="text-xl sm:text-2xl font-normal text-slate-900 font-editorial">
            How PikAI reveals the label
          </h2>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-colors cursor-pointer shadow-2xs active:scale-95"
            aria-label="Previous poster"
          >
            <IconChevronLeft size={16} />
          </button>
          <button
            onClick={handleNext}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-colors cursor-pointer shadow-2xs active:scale-95"
            aria-label="Next poster"
          >
            <IconChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Cards Display Grid / Slider */}
      <div className="max-w-6xl mx-auto px-4">
        {/* Desktop Multi-Card View */}
        <div className="hidden md:grid md:grid-cols-4 gap-4">
          {POSTER_CARDS.map((card, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <div
                key={card.id}
                onClick={() => setActiveIndex(idx)}
                className={`relative rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer ice-surface ${
                  isSelected
                    ? 'border-blue-500/40 ring-2 ring-blue-500/10 shadow-lg -translate-y-1 bg-white'
                    : 'border-slate-200/80 hover:border-slate-300 opacity-80 hover:opacity-100 bg-white/70'
                }`}
              >
                {/* Inspection Corner Ticks */}
                <div className="absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-slate-400/40 pointer-events-none" />
                <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-slate-400/40 pointer-events-none" />
                <div className="absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-slate-400/40 pointer-events-none" />
                <div className="absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-slate-400/40 pointer-events-none" />

                {/* Card Tag & Number */}
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-3 border-b border-slate-100 pb-2">
                  <span className="font-semibold text-blue-600">{card.tag}</span>
                  <span>/{card.number}</span>
                </div>

                <div className="w-8 h-8 rounded-lg bg-blue-50/80 border border-blue-100 flex items-center justify-center mb-3">
                  {card.icon}
                </div>

                <h3 className="text-sm font-semibold text-slate-900 font-sans tracking-tight mb-1.5">
                  {card.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed mb-4 min-h-[48px]">
                  {card.description}
                </p>

                {/* Sample Fact Pill Box */}
                <div className="space-y-1.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-mono">
                  {card.sampleItems.map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-slate-500 text-[10px]">{item.label}</span>
                      <span className="text-slate-800 font-medium text-[10px] truncate max-w-[100px]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Swipeable / Single Card View */}
        <div className="md:hidden">
          <div className="relative rounded-2xl p-6 text-left ice-surface border-blue-500/30 shadow-md bg-white">
            {/* Inspection Corner Ticks */}
            <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-slate-400 pointer-events-none" />
            <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-slate-400 pointer-events-none" />
            <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-slate-400 pointer-events-none" />
            <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-slate-400 pointer-events-none" />

            {/* Current Active Card */}
            {(() => {
              const card = POSTER_CARDS[activeIndex];
              return (
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-4 border-b border-slate-100 pb-2">
                    <span className="font-semibold text-blue-600 tracking-wider">{card.tag}</span>
                    <span>/{card.number}</span>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
                    {card.icon}
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900 font-sans tracking-tight mb-2">
                    {card.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed mb-5">
                    {card.description}
                  </p>

                  <div className="space-y-2 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-mono">
                    {card.sampleItems.map((item, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-slate-500">{item.label}</span>
                        <span className="text-slate-800 font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Dot Indicators */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {POSTER_CARDS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx ? 'w-6 bg-blue-600' : 'w-1.5 bg-slate-300'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
