import React from 'react';
import { IconShieldCheck, IconCheck, IconFileText } from './Icons';

const TRUST_BADGES = [
  {
    title: 'LMPC Rules, 2011',
    subtitle: 'Powered by Legal Metrology',
    icon: <IconShieldCheck size={18} className="text-blue-600" />,
  },
  {
    title: '8 Mandatory Checks',
    subtitle: 'Complete Compliance Coverage',
    icon: <IconCheck size={18} className="text-blue-600" />,
  },
  {
    title: 'Evidence Based',
    subtitle: 'Verified. Transparent. Trustworthy.',
    icon: <IconFileText size={18} className="text-blue-600" />,
  },
  {
    title: 'Private & Secure',
    subtitle: 'Your data stays with you.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

export const TrustDetails: React.FC = () => {
  return (
    <section className="w-full py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TRUST_BADGES.map((badge, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center gap-3.5 text-left transition-all hover:border-blue-200 hover:shadow-xs"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center shrink-0">
                {badge.icon}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-slate-900 font-sans tracking-tight">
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
