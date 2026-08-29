import React from 'react';
import { PikaiLogo, IconShieldCheck, IconRefresh } from './Icons';

interface HeaderProps {
  onReset?: () => void;
  showReset?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onReset, showReset = false }) => {
  return (
    <header className="w-full border-b border-slate-200/80 bg-white/75 backdrop-blur-md sticky top-0 z-40 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
            aria-label="PikAI Home"
          >
            <PikaiLogo size={32} className="shadow-xs transition-transform group-hover:scale-105" />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                  pikAI
                </span>
                <span className="text-[10px] font-mono tracking-widest uppercase text-blue-600 font-semibold px-1.5 py-0.5 rounded bg-blue-50 border border-blue-100 hidden sm:inline">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 font-sans leading-none -mt-0.5">
                Label Inspection
              </p>
            </div>
          </button>
        </div>

        {/* Right Status / Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-mono text-slate-600 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <IconShieldCheck size={13} className="text-emerald-600" />
            <span>Legal Metrology (PCR) 2011</span>
          </div>

          {showReset && onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full text-slate-800 hover:text-blue-600 bg-white hover:bg-slate-50 border border-slate-200 transition-all cursor-pointer shadow-2xs active:scale-97"
            >
              <IconRefresh size={13} />
              <span>New scan</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
