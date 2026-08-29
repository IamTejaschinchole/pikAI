import React from 'react';
import { IconUpload, IconCrosshair, IconShieldCheck, IconFileText } from './Icons';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'UPLOAD IMAGE',
    desc: 'Capture any package label clearly.',
    icon: <IconUpload size={20} className="text-blue-600" />,
  },
  {
    step: '02',
    title: 'EXTRACT TEXT',
    desc: 'PikAI reads the label using Gemini AI.',
    icon: <IconCrosshair size={20} className="text-blue-600" />,
  },
  {
    step: '03',
    title: 'CHECK COMPLIANCE',
    desc: 'We verify against 8 LMPC declarations.',
    icon: <IconShieldCheck size={20} className="text-blue-600" />,
  },
  {
    step: '04',
    title: 'VIEW RESULTS',
    desc: 'Get findings with evidence and explanation.',
    icon: <IconFileText size={20} className="text-blue-600" />,
  },
];

const PILLARS = [
  {
    title: 'Deterministic Compliance',
    desc: 'Rule-based engine ensures consistent, explainable results.',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    title: 'Evidence First',
    desc: 'Every finding is linked to the exact source on the label.',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Built for Reliability',
    desc: 'Designed for accuracy, auditability & trust.',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Secure & Private',
    desc: 'No user data is stored. Your data stays with you.',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="w-full py-12 sm:py-16 border-t border-slate-200/80 bg-gradient-to-b from-transparent to-blue-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-left">
        {/* Header */}
        <div className="mb-10">
          <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 font-editorial">
            How PikAI works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Deterministic packaged commodity compliance verification in 4 steps.
          </p>
        </div>

        {/* 4 Steps Horizontal Flow */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10 relative">
          {WORKFLOW_STEPS.map((item, idx) => (
            <div key={item.step} className="relative flex items-center">
              <div className="w-full p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-blue-300 transition-all">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-3">
                  {item.icon}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono font-bold tracking-wider text-slate-900 mb-1">
                  <span>{item.title}</span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              {/* Connecting Arrow for Desktop */}
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-200 items-center justify-center text-blue-600 text-xs shadow-2xs">
                  →
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 4 Pillars Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200/60">
          {PILLARS.map((p, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/60 border border-slate-200/60">
              <div className="p-1.5 rounded-lg bg-blue-50 shrink-0 mt-0.5">
                {p.icon}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 font-sans">{p.title}</h4>
                <p className="text-[11px] text-slate-500 font-sans mt-0.5 leading-snug">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
