import React, { useState } from 'react';
import type { ScanResponse, ProductLabelExtraction } from '../types/api';
import {
  IconCheck,
  IconX,
  IconAlertTriangle,
  IconChevronDown,
  IconChevronUp,
  IconRefresh,
  IconFileText,
  IconShieldCheck,
} from './Icons';

interface ResultsDocumentProps {
  data: ScanResponse;
  onScanAnother: () => void;
  scannedFiles?: File[];
}

interface CheckDefinition {
  index: string;
  ruleId: string;
  title: string;
  sectionRef: string;
  factKeys: string[];
  getObservedText: (extraction: ProductLabelExtraction) => string | null;
}

const LMPC_CHECKS: CheckDefinition[] = [
  {
    index: '01',
    ruleId: 'LMPC-001',
    title: 'MRP / Retail Sale Price',
    sectionRef: 'Rule 6(1)(e)',
    factKeys: ['mrp'],
    getObservedText: (e) => (e.mrp ? e.mrp : null),
  },
  {
    index: '02',
    ruleId: 'LMPC-002',
    title: 'Net Quantity',
    sectionRef: 'Rule 6(1)(c)',
    factKeys: ['net_quantity'],
    getObservedText: (e) => (e.net_quantity ? e.net_quantity : null),
  },
  {
    index: '03',
    ruleId: 'LMPC-003',
    title: 'Generic / Common Product Name',
    sectionRef: 'Rule 6(1)(b)',
    factKeys: ['product_name', 'product_identity'],
    getObservedText: (e) => e.product_name || e.product_identity || null,
  },
  {
    index: '04',
    ruleId: 'LMPC-004',
    title: 'Manufacturer / Packer / Importer',
    sectionRef: 'Rule 6(1)(a)',
    factKeys: ['manufacturer', 'packer', 'importer'],
    getObservedText: (e) => {
      const parts: string[] = [];
      if (e.manufacturer?.name) parts.push(`Mfg: ${e.manufacturer.name}`);
      if (e.packer?.name) parts.push(`Packer: ${e.packer.name}`);
      if (e.importer?.name) parts.push(`Importer: ${e.importer.name}`);
      return parts.length > 0 ? parts.join(' | ') : null;
    },
  },
  {
    index: '05',
    ruleId: 'LMPC-005',
    title: 'Consumer-Care Information',
    sectionRef: 'Rule 6(2)',
    factKeys: ['consumer_care'],
    getObservedText: (e) => {
      if (!e.consumer_care) return null;
      const parts: string[] = [];
      if (e.consumer_care.phone) parts.push(`Tel: ${e.consumer_care.phone}`);
      if (e.consumer_care.email) parts.push(`Email: ${e.consumer_care.email}`);
      if (e.consumer_care.name) parts.push(`Care: ${e.consumer_care.name}`);
      if (e.consumer_care.address) parts.push(`Addr: ${e.consumer_care.address}`);
      return parts.length > 0 ? parts.join(' | ') : 'Consumer care details declared';
    },
  },
  {
    index: '06',
    ruleId: 'LMPC-006',
    title: 'Country of Origin',
    sectionRef: 'Rule 6(1)(aa)',
    factKeys: ['country_of_origin'],
    getObservedText: (e) => (e.country_of_origin ? e.country_of_origin : null),
  },
  {
    index: '07',
    ruleId: 'LMPC-007',
    title: 'Date Declaration',
    sectionRef: 'Rule 6(1)(d)',
    factKeys: ['dates'],
    getObservedText: (e) => {
      if (e.dates && e.dates.length > 0) {
        return e.dates.map((d) => `${d.label}: ${d.value}`).join(', ');
      }
      return null;
    },
  },
  {
    index: '08',
    ruleId: 'LMPC-008',
    title: 'Unit Sale Price',
    sectionRef: 'Rule 6(11)',
    factKeys: ['unit_sale_price'],
    getObservedText: (e) => (e.unit_sale_price ? e.unit_sale_price : null),
  },
];

export const ResultsDocument: React.FC<ResultsDocumentProps> = ({
  data,
  onScanAnother,
  scannedFiles = [],
}) => {
  const { extraction, result } = data;
  const [expandedCheckId, setExpandedCheckId] = useState<string | null>(null);
  const [showRawFacts, setShowRawFacts] = useState(false);

  const productName = extraction.product_name || extraction.product_identity || 'Packaged Commodity';
  const subtitleDetails = [extraction.net_quantity, extraction.mrp].filter(Boolean).join(' · ');

  // Exact backend status enum formatting
  const overallStatus = result.status;
  const overallTheme =
    overallStatus === 'pass'
      ? {
          label: 'PASS · ALL MANDATORY DECLARATIONS VERIFIED',
          badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
        }
      : overallStatus === 'fail'
      ? {
          label: 'FAIL · MANDATORY DECLARATIONS MISSING / NON-COMPLIANT',
          badgeBg: 'bg-red-50 text-red-800 border-red-200',
          dot: 'bg-red-500',
        }
      : overallStatus === 'needs_review'
      ? {
          label: 'NEEDS REVIEW · CONDITIONAL PROVISIONS REQUIRE VERIFICATION',
          badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
          dot: 'bg-amber-500',
        }
      : {
          label: 'NOT EVALUATED · EVALUATION INCOMPLETE',
          badgeBg: 'bg-slate-50 text-slate-800 border-slate-200',
          dot: 'bg-slate-500',
        };

  const toggleCheck = (ruleId: string) => {
    setExpandedCheckId((prev) => (prev === ruleId ? null : ruleId));
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 sm:py-14 animate-fade-in text-left">
      {/* Inspection Ledger Sheet */}
      <div className="ice-surface rounded-3xl overflow-hidden border-slate-200 shadow-xl bg-white">
        {/* Document Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-blue-50/50 to-white border-b border-slate-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <IconShieldCheck size={16} className="text-blue-600" />
              <span className="text-[11px] font-mono tracking-wider uppercase text-blue-800 font-semibold">
                LEGAL METROLOGY INSPECTION REPORT
              </span>
            </div>

            <span className="text-[11px] font-mono text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200 shadow-2xs">
              8 V1 LMPC Rules
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-normal text-slate-900 mb-1 font-editorial tracking-tight">
            {productName}
          </h1>

          {subtitleDetails && (
            <p className="text-sm font-mono text-slate-600 tracking-tight">
              {subtitleDetails}
            </p>
          )}

          {/* Overall Status Banner */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold tracking-wider ${overallTheme.badgeBg}`}>
              <span className={`w-2 h-2 rounded-full ${overallTheme.dot}`} />
              <span>{overallTheme.label}</span>
            </div>

            <div className="text-[11px] font-mono text-slate-500">
              Verdict: <span className="uppercase font-bold text-slate-900">{overallStatus.replace('_', ' ')}</span>
            </div>
          </div>

          {/* AI Executive Explanation */}
          {result.explanation && (
            <div className="mt-4 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-slate-800 text-xs sm:text-sm leading-relaxed">
              <div className="flex items-center gap-2 mb-1.5 text-blue-900 font-semibold font-mono text-[11px] uppercase tracking-wider">
                <IconFileText size={14} className="text-blue-600" />
                <span>Executive Analysis</span>
              </div>
              <p className="text-slate-700 font-normal">{result.explanation}</p>
            </div>
          )}
        </div>


        {/* 8 Mandatory Checks List */}
        <div className="divide-y divide-slate-100">
          {LMPC_CHECKS.map((check) => {
            const finding = result.findings.find((f) => f.rule_id === check.ruleId);
            const observedValue = check.getObservedText(extraction);

            // Compute exact display status according to backend findings and severity
            let statusKey: 'pass' | 'fail' | 'needs_review' | 'not_evaluated' = 'not_evaluated';
            let statusText = 'Not declared';

            if (finding) {
              if (finding.severity === 'error') {
                statusKey = 'fail';
                statusText = 'Declaration Missing';
              } else if (finding.severity === 'warning') {
                statusKey = 'needs_review';
                statusText = 'Requires Review';
              } else {
                statusKey = 'pass';
                statusText = observedValue || 'Declared';
              }
            } else if (observedValue) {
              statusKey = 'pass';
              statusText = observedValue;
            }

            // Find matching evidence items
            const matchingEvidence = result.evidence.filter(
              (ev) =>
                (finding?.evidence_ids && finding.evidence_ids.includes(ev.id)) ||
                check.factKeys.includes(ev.fact)
            );

            const isExpanded = expandedCheckId === check.ruleId;

            return (
              <div key={check.ruleId} className="group transition-colors hover:bg-blue-50/20">
                <button
                  type="button"
                  onClick={() => toggleCheck(check.ruleId)}
                  className="w-full p-4 sm:px-8 sm:py-5 flex items-start justify-between gap-4 text-left cursor-pointer focus:outline-none"
                  aria-expanded={isExpanded}
                >
                  <div className="space-y-1 flex-1 pr-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        {check.index}
                      </span>
                      <span className="text-xs font-mono text-blue-600 font-semibold">
                        {check.ruleId}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {check.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        {check.sectionRef}
                      </span>
                    </div>

                    <p className="text-xs font-mono text-slate-600 line-clamp-1">
                      {finding?.message || statusText}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 mt-0.5">
                    {/* Status Badge */}
                    {statusKey === 'pass' && (
                      <div className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 text-[11px] font-mono font-bold shadow-2xs">
                        <IconCheck size={12} />
                        <span>PASS</span>
                      </div>
                    )}
                    {statusKey === 'fail' && (
                      <div className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 flex items-center gap-1 text-[11px] font-mono font-bold shadow-2xs">
                        <IconX size={12} />
                        <span>FAIL</span>
                      </div>
                    )}
                    {statusKey === 'needs_review' && (
                      <div className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 text-[11px] font-mono font-bold shadow-2xs">
                        <IconAlertTriangle size={11} />
                        <span>NEEDS REVIEW</span>
                      </div>
                    )}
                    {statusKey === 'not_evaluated' && (
                      <div className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-mono">
                        NOT EVALUATED
                      </div>
                    )}

                    <div className="text-slate-400 group-hover:text-slate-800 transition-colors">
                      {isExpanded ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                    </div>
                  </div>
                </button>

                {/* Expanded Inspection & Evidence Drawer */}
                {isExpanded && (
                  <div className="px-4 pb-5 sm:px-8 sm:pb-6 pt-1 bg-slate-50/70 border-t border-slate-100 text-xs font-mono space-y-3.5 animate-fade-in">
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5 shadow-2xs">
                      <div className="flex items-center justify-between text-slate-500 border-b border-slate-100 pb-2 text-[11px]">
                        <span>Rule Citation: {check.sectionRef}</span>
                        <span>Legal Metrology (Packaged Commodities) Rules, 2011</span>
                      </div>

                      {finding && (
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Evaluation Finding</span>
                          <span className="text-slate-900 font-sans font-medium text-xs sm:text-sm">{finding.message}</span>
                        </div>
                      )}

                      {observedValue && (
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Transcribed Value</span>
                          <span className="text-slate-900 font-mono bg-blue-50/70 text-blue-900 px-2.5 py-1.5 rounded-lg inline-block text-xs mt-1 border border-blue-100">
                            {observedValue}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Verified Evidence Items */}
                    {matchingEvidence.length > 0 ? (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600 block">
                          Attached Evidence References ({matchingEvidence.length})
                        </span>
                        {matchingEvidence.map((ev) => (
                          <div
                            key={ev.id}
                            className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 shadow-2xs"
                          >
                            <div className="space-y-0.5">
                              <span className="font-semibold text-slate-900">Fact: {ev.fact}</span>
                              {ev.observed_value && (
                                <p className="text-slate-600 text-[11px]">
                                  Observed: {ev.observed_value}
                                </p>
                              )}
                              {ev.source?.image_id && (
                                <p className="text-slate-400 text-[10px]">
                                  Source Photo: {ev.source.image_id}
                                </p>
                              )}
                            </div>
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200 shrink-0 font-medium">
                              {ev.id}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400 italic">
                        No direct photographic reference item attached for this check.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Collapsible Verbatim Observations Section */}
        <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setShowRawFacts((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <IconFileText size={14} className="text-blue-600" />
              <span>Verbatim Transcribed Observations ({Object.keys(extraction).length} fields observed)</span>
            </span>
            <span className="text-[11px] text-blue-600 hover:underline">
              {showRawFacts ? 'Hide raw transcript ▲' : 'Inspect JSON ▼'}
            </span>
          </button>

          {showRawFacts && (
            <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200 font-mono text-xs text-slate-800 overflow-x-auto max-h-72 overflow-y-auto shadow-2xs animate-fade-in">
              <pre className="whitespace-pre-wrap leading-relaxed">{JSON.stringify(extraction, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={onScanAnother}
          className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-98"
        >
          <IconRefresh size={15} />
          <span>Scan another package</span>
        </button>

        {scannedFiles.length > 0 && (
          <span className="text-xs font-mono text-slate-500">
            Processed {scannedFiles.length} photo(s)
          </span>
        )}
      </div>
    </div>
  );
};
