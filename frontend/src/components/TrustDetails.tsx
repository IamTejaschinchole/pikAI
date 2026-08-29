import React from 'react';
import { IconShieldCheck, IconCheck, IconFileText, IconCrosshair } from './Icons';

const TRUST_BADGES = [
  {
    title: 'Legal Metrology (PCR) 2011',
    subtitle: 'Rule 6 Declarations Compliance',
    icon: <IconShieldCheck size={16} className="text-blue-600" />,
  },
  {
    title: '8 Locked Compliance Checks',
    subtitle: 'V1 Scope Verified Deterministically',
    icon: <IconCheck size={16} className="text-emerald-600" />,
  },
  {
    title: 'Evidence-Linked Findings',
    subtitle: 'Every finding tied to physical label facts',
    icon: <IconFileText size={16} className="text-indigo-600" />,
  },
  {
    title: 'Zero Ambiguity Logic',
    subtitle: 'Deterministic Python rules engine',
    icon: <IconCrosshair size={16} className="text-blue-500" />,
  },
];

export const TrustDetails: React.FC = () => {
  return (
    <section className="w-full py-8 border-t border-slate-200/60 bg-white/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {TRUST_BADGES.map((badge, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl ice-surface flex items-start gap-3 text-left"
            >
              <div className="p-1.5 rounded-lg bg-blue-50/80 shrink-0 mt-0.5">
                {badge.icon}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-semibold text-slate-900 font-sans leading-snug">
                  {badge.title}
                </h4>
                <p className="text-[11px] text-slate-500 font-sans leading-tight">
                  {badge.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
