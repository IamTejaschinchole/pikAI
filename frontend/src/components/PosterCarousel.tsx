import React, { useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconCrosshair, IconShieldCheck, IconFileText, IconCheck } from './Icons';

interface PosterCard {
  id: string;
  tag: string;
  number: string;
  title: string;
  description: string;
  visualType: 'scan' | 'checklist' | 'evidence' | 'rights';
}

const POSTER_CARDS: PosterCard[] = [
  {
    id: 'card-1',
    tag: 'LABEL',
    number: '01',
    title: 'SCAN ANY LABEL',
    description: 'Upload a package image. PikAI reads the declarations.',
    visualType: 'scan',
  },
  {
    id: 'card-2',
    tag: 'INSPECTION',
    number: '02',
    title: 'CHECK WHAT’S REQUIRED',
    description: 'We verify 8 key Legal Metrology declarations for compliance.',
    visualType: 'checklist',
  },
  {
    id: 'card-3',
    tag: 'EVIDENCE',
    number: '03',
    title: 'SEE WHY IT PASSED',
    description: 'Every finding is backed by extracted text and evidence.',
    visualType: 'evidence',
  },
  {
    id: 'card-4',
    tag: 'EMPOWER',
    number: '04',
    title: 'KNOW YOUR RIGHTS',
    description: 'Be an informed consumer. Because clarity is your right.',
    visualType: 'rights',
  },
];

const CHECKLIST_ITEMS = [
  'MRP / Retail Sale Price',
  'Net Quantity',
  'Generic Name',
  'Manufacturer Details',
  'Consumer Care Info',
  'Country of Origin (if any)',
  'Date Declaration (if any)',
  'Unit Sale Price',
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
    <section className="w-full py-10 sm:py-16 relative">
      {/* Decorative Stamp Emblem on Right Top (From Reference Image) */}
      <div className="hidden lg:block absolute top-6 right-12 pointer-events-none opacity-85">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
            <path
              id="circlePath"
              d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
              fill="none"
            />
            <text className="text-[7.5px] font-mono uppercase tracking-[0.24em] fill-blue-600 font-semibold">
              <textPath href="#circlePath" startOffset="0%">
                TRUST THE EVIDENCE • VERIFY WITH PIKAI •
              </textPath>
            </text>
          </svg>
          <div className="absolute inset-0 m-auto w-10 h-10 rounded-full border border-blue-200/80 flex items-center justify-center bg-blue-50/50">
            <IconShieldCheck size={18} className="text-blue-600" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Carousel Header Controls */}
        <div className="flex items-center justify-between mb-8 text-left">
          <div>
            <span className="text-[11px] font-mono tracking-widest uppercase text-blue-600 font-semibold block mb-1">
              [ INSPECTION / 01 — 04 ]
            </span>
            <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 font-editorial">
              How PikAI inspects the label
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-95"
              aria-label="Previous card"
            >
              <IconChevronLeft size={16} />
            </button>
            <button
              onClick={handleNext}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 flex items-center justify-center transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-95"
              aria-label="Next card"
            >
              <IconChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 4 Editorial Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {POSTER_CARDS.map((card, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <div
                key={card.id}
                onClick={() => setActiveIndex(idx)}
                className={`relative rounded-3xl p-5 sm:p-6 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between border ${
                  isSelected
                    ? 'border-blue-500/50 bg-white shadow-xl ring-2 ring-blue-500/10 -translate-y-1.5'
                    : 'border-slate-200/90 bg-white/70 hover:bg-white hover:border-slate-300 shadow-2xs'
                }`}
              >
                {/* Header: Tag / Number */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-2 border-b border-slate-100 pb-2">
                    <span className="font-bold text-blue-600 tracking-wider uppercase">
                      {card.tag} / {card.number}
                    </span>
                    <span className="text-[10px] text-slate-400">LMPC-V1</span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 font-sans tracking-tight leading-snug mb-1">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed min-h-[36px]">
                    {card.description}
                  </p>
                </div>

                {/* Visual Packaging Card Mockup (Exact Swiss/Editorial Style from Reference) */}
                <div className="relative w-full aspect-4/5 rounded-2xl overflow-hidden bg-gradient-to-b from-blue-600 via-blue-700 to-indigo-900 p-4 text-white flex flex-col justify-between shadow-md border border-blue-400/40">
                  {/* Subtle Corner Brackets on the Visual Container */}
                  <div className="absolute top-2.5 left-2.5 w-2 h-2 border-t border-l border-white/50 pointer-events-none" />
                  <div className="absolute top-2.5 right-2.5 w-2 h-2 border-t border-r border-white/50 pointer-events-none" />
                  <div className="absolute bottom-2.5 left-2.5 w-2 h-2 border-b border-l border-white/50 pointer-events-none" />
                  <div className="absolute bottom-2.5 right-2.5 w-2 h-2 border-b border-r border-white/50 pointer-events-none" />

                  {/* Card Visual Type 1: Scan Any Label */}
                  {card.visualType === 'scan' && (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-mono text-blue-200">
                        <span>SCAN STAGE</span>
                        <span>100% QUALITY</span>
                      </div>

                      {/* Package nutrition table simulation */}
                      <div className="my-auto p-2.5 rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 text-[8.5px] font-mono space-y-1">
                        <div className="border-b border-white/20 pb-1 font-bold">Nutrition Facts</div>
                        <div className="flex justify-between"><span>Energy</span><span>480 kcal</span></div>
                        <div className="flex justify-between"><span>Protein</span><span>7.2 g</span></div>
                        <div className="flex justify-between"><span>Carbohydrate</span><span>64.0 g</span></div>
                        <div className="pt-1 flex justify-center">
                          {/* Barcode visual */}
                          <div className="h-6 w-3/4 flex items-end justify-between px-1 bg-white/90 text-slate-900 rounded">
                            <span className="text-[7px] font-mono">8 901234 567890</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[9px] font-mono text-blue-200">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                          <IconCrosshair size={12} className="text-white" />
                        </div>
                        <span>OPTICAL VISION</span>
                      </div>
                    </>
                  )}

                  {/* Card Visual Type 2: Check What's Required */}
                  {card.visualType === 'checklist' && (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-mono text-blue-200">
                        <span>8 MANDATORY CHECKS</span>
                        <IconShieldCheck size={13} className="text-cyan-300" />
                      </div>

                      <div className="my-auto p-2.5 rounded-lg bg-white/95 text-slate-900 shadow-sm space-y-1">
                        {CHECKLIST_ITEMS.map((item, i) => (
                          <div key={i} className="flex items-center justify-between text-[8px] font-mono">
                            <div className="flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                              <span className="font-medium text-slate-800 truncate max-w-[130px]">{item}</span>
                            </div>
                            <IconCheck size={10} className="text-emerald-600 shrink-0" />
                          </div>
                        ))}
                      </div>

                      <div className="text-[9px] font-mono text-blue-200 text-right">
                        <span>Rule 6 PCR 2011</span>
                      </div>
                    </>
                  )}

                  {/* Card Visual Type 3: Evidence */}
                  {card.visualType === 'evidence' && (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-mono text-blue-200">
                        <span>EVIDENCE LEDGER</span>
                        <IconFileText size={13} className="text-blue-200" />
                      </div>

                      <div className="my-auto p-3 rounded-lg bg-white/95 text-slate-800 space-y-1.5 text-[8.5px] font-mono shadow-sm">
                        <div className="text-[7.5px] font-bold text-slate-400 uppercase">Marketed By:</div>
                        <div className="text-slate-900 font-semibold leading-tight">
                          Green Life Foods Pvt. Ltd.<br />
                          123, Sector 4, Pune - 411045, Maharashtra, India
                        </div>
                        <div className="pt-1 text-[7.5px] text-slate-500">
                          FSSAI Lic. No. 10012022000123
                        </div>
                        <div className="pt-1 text-[7.5px] font-bold text-blue-700">
                          Customer Care: 1800 123 4567
                        </div>
                      </div>

                      <div className="text-[9px] font-mono text-blue-200 flex justify-between">
                        <span>PROOF VERIFIED</span>
                        <span>[ REF: EV-001 ]</span>
                      </div>
                    </>
                  )}

                  {/* Card Visual Type 4: Empower / Rights */}
                  {card.visualType === 'rights' && (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-mono text-blue-200">
                        <span>CONSUMER RIGHTS</span>
                        <span className="text-[10px]">⚖️</span>
                      </div>

                      <div className="my-auto p-4 rounded-xl bg-white/10 backdrop-blur-xs border-2 border-white/40 flex flex-col items-center justify-center text-center">
                        <div className="text-sm font-extrabold tracking-wider uppercase text-white font-sans">
                          CONSUMER
                        </div>
                        <div className="text-sm font-extrabold tracking-wider uppercase text-cyan-300 font-sans">
                          RIGHTS
                        </div>
                        <div className="text-xs font-semibold tracking-wider uppercase text-blue-100 font-sans mt-0.5">
                          PROTECTED
                        </div>
                      </div>

                      <div className="text-[9px] font-mono text-blue-200 text-center">
                        <span>TRANSPARENT · VERIFIABLE</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Dot Indicators */}
        <div className="flex items-center justify-center gap-2 mt-6">
          {POSTER_CARDS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                activeIndex === idx ? 'w-8 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`Go to card ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
