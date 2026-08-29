import { useState } from 'react';
import type { ScanResponse, PackageType } from './types/api';
import { scanProductLabel, ScanApiError } from './api/scan';
import { Header } from './components/Header';
import { Uploader } from './components/Uploader';
import { PosterCarousel } from './components/PosterCarousel';
import { PackageShowcase } from './components/PackageShowcase';
import { HowItWorks } from './components/HowItWorks';
import { TrustDetails } from './components/TrustDetails';
import { AnalysisState } from './components/AnalysisState';
import { ResultsDocument } from './components/ResultsDocument';
import { ErrorBanner } from './components/ErrorBanner';

type AppState = 'IDLE' | 'ANALYZING' | 'RESULTS';

function App() {
  const [state, setState] = useState<AppState>('IDLE');
  const [activeFiles, setActiveFiles] = useState<File[]>([]);
  const [activePackageType, setActivePackageType] = useState<PackageType>('retail');
  const [activeIsImported, setActiveIsImported] = useState<boolean | null>(false);
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const handleAnalyze = async (
    files: File[],
    packageType: PackageType,
    isImported: boolean | null
  ) => {
    setActiveFiles(files);
    setActivePackageType(packageType);
    setActiveIsImported(isImported);
    setError(null);
    setState('ANALYZING');

    try {
      const response = await scanProductLabel(files, packageType, isImported);
      setScanResult(response);
      setState('RESULTS');
    } catch (err: unknown) {
      setState('IDLE');
      if (err instanceof ScanApiError) {
        setError({ message: err.message, code: err.code });
      } else if (err instanceof Error) {
        setError({ message: err.message, code: 'UNKNOWN_ERROR' });
      } else {
        setError({ message: 'An unexpected error occurred during scan.', code: 'UNEXPECTED_ERROR' });
      }
    }
  };

  const handleReset = () => {
    setState('IDLE');
    setScanResult(null);
    setError(null);
    setActiveFiles([]);
  };

  const handleRetry = () => {
    if (activeFiles.length > 0) {
      handleAnalyze(activeFiles, activePackageType, activeIsImported);
    } else {
      setError(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#f4f8fc] text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Subtle Icy Blue Atmospheric Gradient Light Fields */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        {/* Soft Blue Light Field */}
        <div className="absolute -top-36 -left-36 w-[600px] h-[600px] sm:w-[800px] sm:h-[800px] rounded-full bg-blue-200/25 blur-[140px] animate-mesh-1" />

        {/* Soft Ice-Cyan Light Field */}
        <div className="absolute top-1/3 -right-40 w-[600px] h-[600px] sm:w-[850px] sm:h-[850px] rounded-full bg-sky-200/20 blur-[150px] animate-mesh-2" />

        {/* Subtle Indigo Light Field */}
        <div className="absolute -bottom-40 left-1/3 w-[550px] h-[550px] sm:w-[750px] sm:h-[750px] rounded-full bg-indigo-100/25 blur-[140px] animate-mesh-3" />
      </div>

      {/* Main App Structure */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header onReset={handleReset} showReset={state !== 'IDLE'} />

        <main className="flex-1 flex flex-col justify-start">
          {error && (
            <ErrorBanner
              message={error.message}
              code={error.code}
              onRetry={activeFiles.length > 0 ? handleRetry : undefined}
              onDismiss={() => setError(null)}
            />
          )}

          {state === 'IDLE' && (
            <>
              <Uploader onAnalyze={handleAnalyze} isLoading={false} />
              <PosterCarousel />
              <TrustDetails />
              <PackageShowcase />
              <HowItWorks />
            </>
          )}

          {state === 'ANALYZING' && (
            <AnalysisState imageFiles={activeFiles} onCancel={handleReset} />
          )}

          {state === 'RESULTS' && scanResult && (
            <ResultsDocument
              data={scanResult}
              onScanAnother={handleReset}
              scannedFiles={activeFiles}
            />
          )}
        </main>

        {/* Editorial Footer */}
        <footer className="w-full border-t border-slate-200/80 py-8 px-4 mt-auto bg-white/70 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-xs font-mono font-medium text-slate-700">
                pikAI · Deterministic Packaged Commodity Compliance Verification
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                Legal Metrology (Packaged Commodities) Rules, 2011 · 8 Rule 6 Mandatory Declarations
              </p>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
              <span className="font-semibold text-blue-600">v1.0 Final</span>
              <span>·</span>
              <span>Deterministic Verification</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
