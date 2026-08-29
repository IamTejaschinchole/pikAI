import React from 'react';
import { IconUpload, IconCrosshair, IconShieldCheck, IconFileText } from './Icons';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'UPLOAD IMAGES',
    desc: 'Stage 1 to 5 clear photos of package label panels (MRP, quantity, manufacturer, dates).',
    icon: <IconUpload size={20} className="text-blue-600" />,
  },
  {
    step: '02',
    title: 'EXTRACT DECLARATIONS',
    desc: 'Multimodal vision models observe and transcribe printed label text verbatim with zero guessing.',
    icon: <IconCrosshair size={20} className="text-blue-600" />,
  },
  {
    step: '03',
    title: 'DETERMINISTIC EVALUATION',
    desc: 'PikAI rules engine cross-checks extractions against Legal Metrology (PCR) 2011 provisions.',
    icon: <IconShieldCheck size={20} className="text-emerald-600" />,
  },
  {
    step: '04',
    title: 'INSPECT EVIDENCE',
    desc: 'Review pass/fail statuses linked with direct photographic evidence references.',
    icon: <IconFileText size={20} className="text-indigo-600" />,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section className="w-full py-12 sm:py-16 border-t border-slate-200/80 bg-gradient-to-b from-transparent to-blue-50/30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-14">
          <span className="text-[11px] font-mono tracking-widest uppercase text-blue-600 font-semibold block mb-2">
            ARCHITECTURE & WORKFLOW
          </span>
          <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 font-editorial">
            How PikAI verifies packaged commodities
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
            AI is used solely to transcribe physical label observations. Compliance verdicts are computed deterministically.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-5 rounded-2xl ice-surface text-left relative group hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {item.step}
                </span>
              </div>

              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-900 mb-2">
                {item.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
