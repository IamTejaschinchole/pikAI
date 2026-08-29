import React, { useState } from 'react';
import { IconShieldCheck, IconRefresh, IconCrosshair, IconCheck } from './Icons';

interface HeaderProps {
  onReset?: () => void;
  showReset?: boolean;
  onStartInspection?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  showReset = false,
  onStartInspection,
}) => {
  const [showRulesDropdown, setShowRulesDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setShowRulesDropdown(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartInspection = () => {
    if (onStartInspection) {
      onStartInspection();
    } else {
      scrollToSection('upload-stage');
    }
  };

  return (
    <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg p-1 -ml-1 transition-all"
            aria-label="pikAI Home"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                pik<span className="text-blue-600">AI</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500 font-medium hidden sm:inline-block">
                Label Inspection
              </span>
            </div>
          </button>
        </div>

        {/* Center / Right Navigation */}
        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
          {/* LMPC Rules Pill Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRulesDropdown((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono transition-colors cursor-pointer"
            >
              <IconShieldCheck size={14} className="text-blue-600" />
              <span>LMPC Rules, 2011</span>
              <svg className={`w-3.5 h-3.5 transition-transform ${showRulesDropdown ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Rules Popover Drawer */}
            {showRulesDropdown && (
              <div className="absolute top-full mt-2 left-0 w-72 rounded-2xl bg-white border border-slate-200 p-4 shadow-xl text-left z-50 animate-fade-in text-slate-800">
                <div className="text-[10px] font-mono uppercase tracking-wider text-blue-600 font-bold mb-2">
                  Legal Metrology (PCR) 2011
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  PikAI deterministically verifies all 8 mandatory label declarations under Rule 6 for packaged commodities.
                </p>
                <div className="space-y-1.5 border-t border-slate-100 pt-2 text-[11px] font-mono text-slate-700">
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 1. MRP / Retail Sale Price</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 2. Net Quantity</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 3. Generic Product Name</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 4. Manufacturer Details</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 5. Consumer-Care Info</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 6. Country of Origin</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 7. Date Declaration</div>
                  <div className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> 8. Unit Sale Price</div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => scrollToSection('sample-commodities')}
            className="hover:text-blue-600 transition-colors cursor-pointer"
          >
            About
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-blue-600 transition-colors cursor-pointer"
          >
            How it works
          </button>
          <button
            onClick={() => scrollToSection('sample-commodities')}
            className="hover:text-blue-600 transition-colors cursor-pointer font-mono"
          >
            Checks (8)
          </button>

          {showReset && onReset ? (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full text-slate-800 hover:text-blue-600 bg-white hover:bg-slate-50 border border-slate-200 transition-all cursor-pointer shadow-2xs active:scale-97"
            >
              <IconRefresh size={13} />
              <span>New scan</span>
            </button>
          ) : (
            <button
              onClick={handleStartInspection}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-97"
            >
              <span>Start Inspection</span>
              <IconCrosshair size={13} />
            </button>
          )}
        </div>

        {/* Mobile Header Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {showReset && onReset ? (
            <button
              onClick={onReset}
              className="p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
              aria-label="Reset scan"
            >
              <IconRefresh size={16} />
            </button>
          ) : (
            <button
              onClick={handleStartInspection}
              className="px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <span>Inspect</span>
              <IconCrosshair size={12} />
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 text-slate-700 hover:text-slate-900"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 py-4 space-y-3 text-left animate-fade-in">
          <div className="px-3 py-2 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-between text-xs font-mono text-blue-900">
            <span>Legal Metrology (PCR) 2011</span>
            <span className="font-bold">8 Checks</span>
          </div>
          <button
            onClick={() => scrollToSection('upload-stage')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            Optical Inspection Stage
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            How PikAI Works
          </button>
          <button
            onClick={() => scrollToSection('sample-commodities')}
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            Sample Packaged Commodities (8)
          </button>
        </div>
      )}
    </header>
  );
};
