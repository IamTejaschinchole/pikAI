import React, { useState, useRef, useCallback } from 'react';
import type { PackageType } from '../types/api';
import { IconCamera, IconUpload, IconX, IconInfo, IconCrosshair, IconSliders } from './Icons';

interface SelectedImage {
  file: File;
  previewUrl: string;
  id: string;
}

interface UploaderProps {
  onAnalyze: (files: File[], packageType: PackageType, isImported: boolean | null) => void;
  isLoading?: boolean;
}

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
    <div id="upload-stage" className="w-full max-w-4xl mx-auto px-4 py-8 sm:py-12 text-center">
      {/* Hero Headline */}
      <div className="mb-10 sm:mb-14 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/80 border border-blue-200/60 shadow-2xs">
          <IconCrosshair size={13} className="text-blue-600" />
          <span className="text-[11px] font-mono tracking-wider uppercase text-blue-800 font-semibold">
            LEGAL METROLOGY ACT, 2009 · RULE 6 VERIFICATION
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-normal text-slate-900 font-editorial tracking-tight leading-[1.05]">
          What’s really <br />
          <span className="italic text-blue-600">on the label?</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto font-normal leading-relaxed">
          Examine mandatory Legal Metrology declarations on your packaged commodities with verifiable precision.
        </p>

        <div className="flex items-center justify-center gap-3 text-[11px] font-mono text-slate-500 font-medium pt-1">
          <span className="text-blue-700">READ</span>
          <span className="text-slate-300">·</span>
          <span className="text-blue-700">CHECK</span>
          <span className="text-slate-300">·</span>
          <span className="text-blue-700">UNDERSTAND</span>
        </div>
      </div>

      {/* Main Upload / Staging Chamber */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-3xl p-6 sm:p-10 transition-all text-center ice-surface ${
            isDragging
              ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-500/10'
              : 'border-slate-200/90 hover:border-blue-300 bg-white/90'
          }`}
        >
          {/* Subtle Crop Brackets */}
          <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t-2 border-l-2 border-slate-400/60 pointer-events-none" />
          <div className="absolute top-4 right-4 w-3.5 h-3.5 border-t-2 border-r-2 border-slate-400/60 pointer-events-none" />
          <div className="absolute bottom-4 left-4 w-3.5 h-3.5 border-b-2 border-l-2 border-slate-400/60 pointer-events-none" />
          <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b-2 border-r-2 border-slate-400/60 pointer-events-none" />

          {/* Coordinate Header */}
          <div className="absolute top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono tracking-widest text-slate-400 uppercase pointer-events-none">
            [ OPTICAL INSPECTION STAGE · V1.0 ]
          </div>

          {images.length === 0 ? (
            <div className="py-6 sm:py-8 flex flex-col items-center">
              {/* Package Illustration / Hero Preview Frame */}
              <div className="relative mb-6 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-gradient-to-b from-blue-50 to-indigo-50/60 border border-blue-200/70 shadow-sm flex flex-col justify-between p-3 transform -rotate-1 group-hover:rotate-0 transition-transform duration-300">
                  <div className="flex justify-between items-center text-[9px] font-mono text-blue-700 font-medium">
                    <span>LMPC</span>
                    <span>100g</span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <div className="h-1.5 bg-blue-200/70 rounded w-3/4 mx-auto" />
                    <div className="h-1.5 bg-blue-100 rounded w-1/2 mx-auto" />
                    <div className="h-1.5 bg-blue-300/50 rounded w-2/3 mx-auto" />
                  </div>
                  <div className="text-[9px] font-mono text-blue-600 font-bold text-right">
                    ₹100
                  </div>
                </div>

                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-md group-hover:bg-blue-600 transition-colors">
                  <IconCrosshair size={16} className="text-white" />
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-normal text-slate-900 mb-1.5 font-editorial">
                Stage package photos for inspection
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                Upload up to 5 clear photos showing MRP, net quantity, manufacturer, dates, and ingredients.
              </p>

              {/* Action Buttons */}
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
              <div className="mt-8 pt-5 border-t border-slate-100 w-full flex items-center justify-center">
                <button
                  type="button"
                  onClick={loadSampleImage}
                  className="text-xs font-mono text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5 cursor-pointer group"
                >
                  <span>→ Try with sample chocolate package label</span>
                  <span className="text-[10px] font-accent text-slate-400 group-hover:text-blue-600">
                    (1-click demo)
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2">
              {/* Selected Images Gallery */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-900 font-semibold">
                      Staged Photos ({images.length}/5)
                    </span>
                    <span className="text-[11px] font-accent text-blue-600">ready to inspect</span>
                  </div>

                  {images.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-mono text-blue-600 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                    >
                      + Add another angle
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      className="relative group rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 border border-slate-200 shadow-2xs transition-all hover:border-blue-400"
                    >
                      <img
                        src={image.previewUrl}
                        alt={`Package view ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/10 opacity-80 group-hover:opacity-90 transition-opacity" />

                      <div className="absolute bottom-2 left-2 flex items-center gap-1 text-[10px] font-mono text-white bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full border border-white/20">
                        <span>VIEW #{index + 1}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleRemoveImage(image.id, e)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Remove image"
                      >
                        <IconX size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Hidden File Inputs */}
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

        {/* Validation Error Banner */}
        {validationError && (
          <div className="p-3.5 rounded-2xl bg-red-50/90 backdrop-blur-xs border border-red-200 text-red-700 text-xs flex items-start gap-2.5 text-left">
            <IconInfo size={16} className="shrink-0 mt-0.5 text-red-600" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Regulatory Context Options Drawer */}
        <div className="p-5 rounded-3xl ice-surface text-left space-y-4 bg-white/90">
          <button
            type="button"
            onClick={() => setShowAdvancedContext((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <span className="flex items-center gap-2 font-semibold uppercase tracking-wider text-slate-800">
              <IconSliders size={13} className="text-blue-600" />
              <span>Inspection Parameters</span>
            </span>
            <span className="text-[11px] text-blue-600 hover:underline">
              {showAdvancedContext ? 'Collapse settings ▲' : 'Tune context ▼'}
            </span>
          </button>

          {showAdvancedContext && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <label htmlFor="package-type-select" className="block text-xs font-medium text-slate-700 mb-1.5 font-sans">
                  Package Commodity Class
                </label>
                <select
                  id="package-type-select"
                  value={packageType}
                  onChange={(e) => setPackageType(e.target.value as PackageType)}
                  className="w-full text-xs font-mono rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-500 transition-colors shadow-2xs"
                >
                  <option value="retail">Retail Package (Standard Consumer Goods)</option>
                  <option value="wholesale">Wholesale Package (Distribution & Trade)</option>
                  <option value="industrial">Industrial / Institutional Pack</option>
                  <option value="unknown">Auto-detect / Standard Evaluation</option>
                </select>
              </div>

              <div>
                <label htmlFor="origin-type-select" className="block text-xs font-medium text-slate-700 mb-1.5 font-sans">
                  Origin / Manufacture Location
                </label>
                <select
                  id="origin-type-select"
                  value={isImported ? 'imported' : 'domestic'}
                  onChange={(e) => setIsImported(e.target.value === 'imported')}
                  className="w-full text-xs font-mono rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-500 transition-colors shadow-2xs"
                >
                  <option value="domestic">Domestic (Manufactured in India)</option>
                  <option value="imported">Imported Commodity (Requires Importer & Country)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Primary CTA Button */}
        <div>
          <button
            type="submit"
            disabled={images.length === 0 || isLoading}
            className={`w-full py-4 px-6 rounded-full font-medium text-base transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-md active:scale-99 ${
              images.length === 0 || isLoading
                ? 'bg-slate-200 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg hover:shadow-blue-500/20'
            }`}
          >
            <span>Start Inspection</span>
            <span className="font-mono text-xs opacity-80 bg-white/20 px-2.5 py-0.5 rounded-full">
              {images.length} {images.length === 1 ? 'photo' : 'photos'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
