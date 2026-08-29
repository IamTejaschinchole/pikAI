import React, { useState, useRef, useCallback } from 'react';
import type { PackageType } from '../types/api';
import { IconCamera, IconUpload, IconX, IconInfo, IconCrosshair, IconSliders, IconCheck } from './Icons';
import { PackageGraphic } from './PackageShowcase';

interface SelectedImage {
  file: File;
  previewUrl: string;
  id: string;
}

interface UploaderProps {
  onAnalyze: (files: File[], packageType: PackageType, isImported: boolean | null) => void;
  isLoading?: boolean;
}

const MANDATORY_CHECKS_SUMMARY = [
  { id: 'LMPC-001', name: 'MRP / Retail Sale Price' },
  { id: 'LMPC-002', name: 'Net Quantity' },
  { id: 'LMPC-003', name: 'Generic / Common Product Name' },
  { id: 'LMPC-004', name: 'Manufacturer / Packer / Importer' },
  { id: 'LMPC-005', name: 'Consumer-Care Information' },
  { id: 'LMPC-006', name: 'Country of Origin (where applicable)' },
  { id: 'LMPC-007', name: 'Date Declaration (where applicable)' },
  { id: 'LMPC-008', name: 'Unit Sale Price' },
];

export const Uploader: React.FC<UploaderProps> = ({ onAnalyze, isLoading = false }) => {
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [packageType, setPackageType] = useState<PackageType>('retail');
  const [isImported, setIsImported] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showAdvancedContext, setShowAdvancedContext] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleAddFiles = useCallback((incomingFiles: FileList | File[]) => {
    setValidationError(null);
    const filesArray = Array.from(incomingFiles);

    if (filesArray.length === 0) return;

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxFileSize = 10 * 1024 * 1024; // 10MB

    const validNewImages: SelectedImage[] = [];

    for (const file of filesArray) {
      if (!allowedMimeTypes.includes(file.type)) {
        setValidationError(`"${file.name}" is not a supported format. Please use JPG, PNG, or WebP.`);
        return;
      }
      if (file.size > maxFileSize) {
        setValidationError(`"${file.name}" exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
        return;
      }

      validNewImages.push({
        file,
        previewUrl: URL.createObjectURL(file),
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      });
    }

    setImages((prev) => {
      const combined = [...prev, ...validNewImages];
      if (combined.length > 5) {
        setValidationError('Maximum 5 images allowed per scan. Kept the first 5.');
        return combined.slice(0, 5);
      }
      return combined;
    });
  }, []);

  const handleRemoveImage = (idToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setImages((prev) => {
      const removed = prev.find((img) => img.id === idToRemove);
      if (removed) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      return prev.filter((img) => img.id !== idToRemove);
    });
    setValidationError(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      setValidationError('Please upload or snap at least one package label photo.');
      return;
    }
    const filesToSubmit = images.map((img) => img.file);
    onAnalyze(filesToSubmit, packageType, isImported);
  };

  const loadSampleImage = async () => {
    try {
      setValidationError(null);
      const res = await fetch('/chocolate.jpg');
      if (!res.ok) {
        throw new Error('Sample image not found');
      }
      const blob = await res.blob();
      const sampleFile = new File([blob], 'chocolate.jpg', { type: 'image/jpeg' });
      handleAddFiles([sampleFile]);
    } catch {
      setValidationError('Could not load sample image. Please upload a photo directly.');
    }
  };

  return (
    <div id="upload-stage" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-center">
      {/* Hero Headline & Eyebrow */}
      <div className="mb-12 sm:mb-16 space-y-4 max-w-4xl mx-auto relative">
        {/* L-Shape Corner Brackets Framing Hero */}
        <div className="hidden md:block absolute -top-4 -left-8 w-6 h-6 border-t-2 border-l-2 border-blue-600 pointer-events-none" />
        <div className="hidden md:block absolute -top-4 -right-8 w-6 h-6 border-t-2 border-r-2 border-blue-600 pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50/80 border border-blue-200/80 shadow-2xs">
          <IconCrosshair size={13} className="text-blue-600" />
          <span className="text-[11px] font-mono tracking-wider uppercase text-blue-800 font-semibold">
            LOOK CLOSER • LABEL VERIFICATION
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-normal text-slate-900 font-editorial tracking-tight leading-[1.08]">
          What’s really <br />
          <span className="italic text-blue-600">on the label?</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto font-normal leading-relaxed">
          Examine mandatory Legal Metrology declarations on your packaged commodities with verifiable precision.
        </p>

        <div className="flex items-center justify-center gap-3 text-[11px] font-mono text-slate-500 font-semibold tracking-wider pt-2">
          <span className="text-blue-700">READ</span>
          <span className="text-slate-300">•</span>
          <span className="text-blue-700">CHECK</span>
          <span className="text-slate-300">•</span>
          <span className="text-blue-700">UNDERSTAND</span>
        </div>
      </div>

      {/* Main Optical Inspection Stage Form */}
      <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Upload Dropzone & Photo Staging Chamber (7 cols) */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 transition-all text-center flex flex-col justify-between relative bg-white border ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-500/10'
                : 'border-slate-200/90 hover:border-blue-300 shadow-sm'
            }`}
          >
            {/* Precision Corner Reticles */}
            <div className="absolute top-3.5 left-3.5 w-3 h-3 border-t-2 border-l-2 border-slate-400 pointer-events-none" />
            <div className="absolute top-3.5 right-3.5 w-3 h-3 border-t-2 border-r-2 border-slate-400 pointer-events-none" />
            <div className="absolute bottom-3.5 left-3.5 w-3 h-3 border-b-2 border-l-2 border-slate-400 pointer-events-none" />
            <div className="absolute bottom-3.5 right-3.5 w-3 h-3 border-b-2 border-r-2 border-slate-400 pointer-events-none" />

            {/* Stage Tag */}
            <div className="text-left mb-6">
              <span className="text-[10px] font-mono tracking-widest text-blue-600 font-bold uppercase block mb-1">
                [ OPTICAL INSPECTION STAGE ]
              </span>
              <h3 className="text-xl sm:text-2xl font-normal text-slate-900 font-editorial">
                Stage package photos for inspection
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload up to 5 clear photos showing MRP, net quantity, manufacturer, dates and ingredients.
              </p>
            </div>

            {images.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center my-auto">
                {/* 3D Package Family Illustration in Dropzone */}
                <div className="relative mb-6 flex items-center justify-center gap-2 cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
                  <div className="w-20 h-24 transform -rotate-6 transition-transform group-hover:rotate-0">
                    <PackageGraphic type="chips" className="w-full h-full drop-shadow-sm" />
                  </div>
                  <div className="w-20 h-24 transform rotate-6 z-10 transition-transform group-hover:rotate-0">
                    <PackageGraphic type="milk" className="w-full h-full drop-shadow-sm" />
                  </div>
                </div>

                {/* Upload & Snap Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold tracking-wide transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-97"
                  >
                    <IconUpload size={15} />
                    <span>Upload photos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold tracking-wide transition-all shadow-2xs flex items-center gap-2 cursor-pointer active:scale-97"
                  >
                    <IconCamera size={15} />
                    <span>Snap photo</span>
                  </button>
                </div>

                {/* 1-Click Sample Inspection Trigger */}
                <div className="mt-6 pt-4 border-t border-slate-100 w-full flex items-center justify-center">
                  <button
                    type="button"
                    onClick={loadSampleImage}
                    className="text-xs font-mono text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5 cursor-pointer group font-medium"
                  >
                    <span>→ Try with sample chocolate package label</span>
                    <span className="text-[10px] text-slate-400 group-hover:text-blue-600">
                      (1-click demo)
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-2 text-left">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-slate-900 uppercase">
                    Staged Photos ({images.length}/5)
                  </span>
                  {images.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-mono text-blue-600 hover:underline font-medium cursor-pointer"
                    >
                      + Add another angle
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      className="relative group rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 border border-slate-200 shadow-2xs"
                    >
                      <img
                        src={image.previewUrl}
                        alt={`Package angle ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 text-[9px] font-mono text-white bg-black/60 px-2 py-0.5 rounded-full">
                        VIEW #{index + 1}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleRemoveImage(image.id, e)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Remove image"
                      >
                        <IconX size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hidden Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleAddFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleAddFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          {/* Right Column: 8 Mandatory Checks Overview & Parameters (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 bg-white border border-slate-200/90 shadow-sm text-left flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <span className="text-[10px] font-mono tracking-widest text-blue-600 font-bold uppercase">
                  [ 8 MANDATORY CHECKS ]
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  LMPC Rules, 2011
                </span>
              </div>

              {/* 8 Checks Rows */}
              <div className="space-y-2">
                {MANDATORY_CHECKS_SUMMARY.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50/80 border border-slate-100 text-xs font-mono text-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <IconCheck size={10} />
                      </div>
                      <span className="truncate max-w-[190px] sm:max-w-[220px]">{check.name}</span>
                    </div>
                    <span className="text-[10px] text-blue-600 font-semibold shrink-0">
                      {check.id}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inspection Context Options */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAdvancedContext((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-mono text-slate-600 hover:text-slate-900 cursor-pointer mb-2"
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <IconSliders size={13} className="text-blue-600" />
                  <span>Inspection Context Settings</span>
                </span>
                <span className="text-blue-600 text-[11px]">
                  {showAdvancedContext ? '▲ Close' : '▼ Tune'}
                </span>
              </button>

              {showAdvancedContext && (
                <div className="space-y-3 pt-2 text-xs">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1 font-sans">
                      Commodity Class
                    </label>
                    <select
                      value={packageType}
                      onChange={(e) => setPackageType(e.target.value as PackageType)}
                      className="w-full text-xs font-mono rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      <option value="retail">Retail Package (Consumer Goods)</option>
                      <option value="wholesale">Wholesale Package</option>
                      <option value="industrial">Industrial / Institutional Pack</option>
                      <option value="unknown">Auto-detect / Standard</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1 font-sans">
                      Manufacture Origin
                    </label>
                    <select
                      value={isImported ? 'imported' : 'domestic'}
                      onChange={(e) => setIsImported(e.target.value === 'imported')}
                      className="w-full text-xs font-mono rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      <option value="domestic">Domestic (Made in India)</option>
                      <option value="imported">Imported Commodity</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 text-left">
            <IconInfo size={16} className="shrink-0 mt-0.5 text-red-600" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Primary CTA Action Button */}
        <div>
          <button
            type="submit"
            disabled={images.length === 0 || isLoading}
            className={`w-full py-4 px-8 rounded-full font-medium text-base transition-all flex items-center justify-center gap-3 cursor-pointer shadow-md active:scale-99 ${
              images.length === 0 || isLoading
                ? 'bg-slate-200 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg hover:shadow-blue-500/25'
            }`}
          >
            <span>Start Inspection</span>
            <IconCrosshair size={18} />
            {images.length > 0 && (
              <span className="font-mono text-xs opacity-90 bg-white/20 px-2.5 py-0.5 rounded-full">
                {images.length} {images.length === 1 ? 'photo' : 'photos'}
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
