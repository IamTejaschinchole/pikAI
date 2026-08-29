import React, { useState, useEffect } from 'react';
import { IconCrosshair } from './Icons';

interface AnalysisStateProps {
  imageFiles: File[];
  onCancel?: () => void;
}

const SCAN_MESSAGES = [
  'Reading package declarations verbatim...',
  'Extracting printed label text with multimodal vision...',
  'Evaluating 8 mandatory Legal Metrology rules deterministically...',
  'Compiling photographic evidence ledger...',
];

export const AnalysisState: React.FC<AnalysisStateProps> = ({ imageFiles, onCancel }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  const primaryImage = imageFiles[0];
  const primaryImageUrl = React.useMemo(() => {
    if (!primaryImage) return '';
    return URL.createObjectURL(primaryImage);
  }, [primaryImage]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % SCAN_MESSAGES.length);
    }, 2200);
    return () => {
      clearInterval(interval);
      if (primaryImageUrl) URL.revokeObjectURL(primaryImageUrl);
    };
  }, [primaryImageUrl]);

  return (
    <div className="w-full max-w-lg mx-auto px-4 py-12 text-center animate-fade-in">
      {/* Header & Status Pill */}
      <div className="mb-8 space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs mb-1">
          <IconCrosshair size={13} className="text-blue-600 animate-spin" style={{ animationDuration: '3.5s' }} />
          <span className="text-[11px] font-mono tracking-widest uppercase text-blue-700 font-bold">
            OPTICAL INSPECTION IN PROGRESS
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 font-editorial min-h-[44px]">
          {SCAN_MESSAGES[messageIndex]}
        </h2>

        <p className="text-xs sm:text-sm text-slate-500 font-light max-w-sm mx-auto leading-relaxed">
          Evaluating declarations deterministically against Legal Metrology (PCR) 2011 provisions.
        </p>
      </div>

      {/* Optical Inspection Chamber */}
      <div className="relative mx-auto w-full max-w-xs sm:max-w-sm aspect-4/5 rounded-3xl overflow-hidden bg-white border border-blue-200/80 shadow-2xl p-2.5">
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950">
          {primaryImageUrl ? (
            <img
              src={primaryImageUrl}
              alt="Inspecting package label"
              className="w-full h-full object-cover filter contrast-[1.05]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 font-mono text-xs">
              Staging label image...
            </div>
          )}

          {/* Optical Grid Lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Ice-Blue Laser Sweep Line */}
          <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#38bdf8] pointer-events-none animate-scan-laser" />

          {/* Precision Reticles on Corners */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400 pointer-events-none drop-shadow-xs" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400 pointer-events-none drop-shadow-xs" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-400 pointer-events-none drop-shadow-xs" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-400 pointer-events-none drop-shadow-xs" />

          {/* Sensor Header Tag */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[9px] font-mono text-cyan-200 border border-cyan-400/30">
            OPTICAL SENSOR ACTIVE · 100%
          </div>

          {/* Photo Count Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs text-[11px] font-mono text-white border border-white/20 shadow-md">
            {imageFiles.length > 1 ? `Inspecting ${imageFiles.length} photos` : 'Examining label panel'}
          </div>
        </div>
      </div>

      {/* Active Process Status */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
          <span>Cross-checking 8 LMPC mandatory rules...</span>
        </div>

        {onCancel && (
          <button
            onClick={onCancel}
            className="text-xs font-mono text-slate-500 hover:text-slate-900 underline cursor-pointer mt-1"
          >
            Cancel and select another photo
          </button>
        )}
      </div>
    </div>
  );
};
