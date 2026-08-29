import React from 'react';
import { IconAlertTriangle, IconRefresh } from './Icons';

interface ErrorBannerProps {
  message: string;
  code?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  code,
  onRetry,
  onDismiss,
}) => {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4 animate-fade-in">
      <div className="p-5 sm:p-6 rounded-3xl bg-[#fff5f2]/90 backdrop-blur-md border border-[#fecaca] shadow-sm text-left">
        <div className="flex items-start gap-3.5">
          <div className="w-8 h-8 rounded-full bg-[#fee2e2] text-[#d94f26] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
            <IconAlertTriangle size={16} />
          </div>

          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#991b1b]">
                Inspection Could Not Complete
              </h4>
              {code && (
                <span className="text-[10px] font-mono uppercase bg-[#fee2e2] text-[#991b1b] px-2.5 py-0.5 rounded-full border border-[#fecaca]">
                  {code}
                </span>
              )}
            </div>

            <p className="text-xs text-[#7f1d1d] font-sans leading-relaxed">
              {message}
            </p>

            <div className="pt-3 flex items-center gap-3">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="px-4 py-2 rounded-full bg-[#d94f26] hover:bg-[#b33e1c] text-white text-xs font-medium transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer active:scale-97"
                >
                  <IconRefresh size={12} />
                  <span>Try again</span>
                </button>
              )}

              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="px-3.5 py-2 rounded-full bg-white/80 hover:bg-white text-[#991b1b] border border-[#fecaca] text-xs font-medium transition-all cursor-pointer active:scale-97"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
