import type { CSSProperties } from 'react'
import type {
  ComplianceFinding,
  Evidence,
  ScanResponse,
  SelectedImage,
} from '../types/scan'

interface ResultsViewProps {
  response: ScanResponse
  images: SelectedImage[]
  onStartOver: () => void
}

const RULE_TITLES: Record<string, string> = {
  'LMPC-001': 'MRP',
  'LMPC-002': 'Net quantity',
  'LMPC-003': 'Product name',
  'LMPC-004': 'Maker or importer',
  'LMPC-005': 'Consumer care',
  'LMPC-006': 'Country of origin',
  'LMPC-007': 'Date declaration',
  'LMPC-008': 'Unit sale price',
}

const FACT_TITLES: Record<string, string> = {
  product_name: 'Product name',
  product_identity: 'Product identity',
  manufacturer: 'Manufacturer',
  packer: 'Packer',
  importer: 'Importer',
  consumer_care: 'Consumer care',
  net_quantity: 'Net quantity',
  mrp: 'MRP',
  unit_sale_price: 'Unit sale price',
  dates: 'Date',
  country_of_origin: 'Country of origin',
  ingredients: 'Ingredient',
  other_observations: 'Other observation',
}

const STATUS_COPY = {
  pass: {
    title: 'The declared details check out.',
    note: 'PikAI found no failing or review-level findings in this scan.',
    tone: 'positive',
  },
  fail: {
    title: 'Some declarations need attention.',
    note: 'Review the items marked as errors below.',
    tone: 'negative',
  },
  needs_review: {
    title: 'A few details need a closer look.',
    note: 'PikAI could not confidently resolve every applicable declaration.',
    tone: 'caution',
  },
  not_evaluated: {
    title: 'This label was not evaluated.',
    note: 'Try again with clearer photos of the full package.',
    tone: 'neutral',
  },
} as const

const severitySymbol = (severity: string) => {
  if (severity === 'info') {
    return '✓'
  }
  if (severity === 'warning') {
    return '!'
  }
  if (severity === 'error') {
    return '×'
  }
  return '·'
}

const formatObservedValue = (value: string | null): string => {
  if (!value) {
    return 'No observed text provided'
  }

  if (value.startsWith('{') && value.endsWith('}')) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (typeof parsed === 'object' && parsed !== null) {
        const parts = Object.values(parsed).filter(
          (item): item is string => typeof item === 'string' && item.length > 0,
        )
        if (parts.length > 0) {
          return parts.join(' · ')
        }
      }
    } catch {
      return value
    }
  }

  return value
}

const EvidenceItem = ({
  evidence,
  sourceImage,
}: {
  evidence: Evidence
  sourceImage?: SelectedImage
}) => (
  <li className="evidence-item">
    {sourceImage && (
      <img
        src={sourceImage.previewUrl}
        alt={`Source package photo: ${sourceImage.file.name}`}
      />
    )}
    <div>
      <span className="evidence-fact">
        {FACT_TITLES[evidence.fact] ?? evidence.fact}
      </span>
      <p>{formatObservedValue(evidence.observed_value)}</p>
      <div className="evidence-meta">
        {evidence.source?.image_id && <span>Photo: {evidence.source.image_id}</span>}
        {evidence.source?.region_id && <span>Region: {evidence.source.region_id}</span>}
        {evidence.source?.description && <span>{evidence.source.description}</span>}
        {typeof evidence.confidence === 'number' && (
          <span>Confidence: {Math.round(evidence.confidence * 100)}%</span>
        )}
      </div>
    </div>
  </li>
)

const FindingItem = ({
  finding,
  evidence,
  images,
  index,
}: {
  finding: ComplianceFinding
  evidence: Evidence[]
  images: SelectedImage[]
  index: number
}) => {
  const linkedEvidence = finding.evidence_ids
    .map((id) => evidence.find((item) => item.id === id))
    .filter((item): item is Evidence => item !== undefined)

  return (
    <li
      className={`finding finding-${finding.severity}`}
      style={{ '--finding-index': index } as CSSProperties}
    >
      <div className="finding-main">
        <div className="finding-title">
          <span className="finding-symbol" aria-hidden="true">
            {severitySymbol(finding.severity)}
          </span>
          <div>
            <h3>{RULE_TITLES[finding.rule_id] ?? 'Compliance check'}</h3>
            <span className="rule-id">{finding.rule_id}</span>
          </div>
        </div>
        <div className="finding-copy">
          <span className="severity-label">{finding.severity}</span>
          <p>{finding.message}</p>
        </div>
      </div>

      {linkedEvidence.length > 0 && (
        <details className="evidence-disclosure">
          <summary>
            <span>Evidence</span>
            <span className="evidence-link">
              View what PikAI found
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 10l4 4 4-4" />
              </svg>
            </span>
          </summary>
          <ul className="evidence-list">
            {linkedEvidence.map((item) => (
              <EvidenceItem
                key={item.id}
                evidence={item}
                sourceImage={images.find(
                  (image) => image.file.name === item.source?.image_id,
                )}
              />
            ))}
          </ul>
        </details>
      )}
    </li>
  )
}

export function ResultsView({ response, images, onStartOver }: ResultsViewProps) {
  const { extraction, result } = response
  const statusCopy =
    STATUS_COPY[result.status as keyof typeof STATUS_COPY] ?? {
      title: 'PikAI returned an unfamiliar status.',
      note: 'Review the findings below and use the backend status as the source of truth.',
      tone: 'neutral',
    }
  const productName =
    extraction.product_name || extraction.product_identity || 'Packaged product'
  const productDetails = [extraction.net_quantity, extraction.mrp].filter(Boolean)

  return (
    <section className="results-view" aria-labelledby="results-heading">
      <div className="results-kicker">
        <span>PikAI check</span>
        <span className="status-code">Backend status: {result.status}</span>
      </div>

      <header className="results-header">
        <div>
          <p className="eyebrow">Inspection result</p>
          <h1 id="results-heading">{statusCopy.title}</h1>
          <p>{statusCopy.note}</p>
        </div>
        <div className={`status-stamp status-${statusCopy.tone}`}>
          <span aria-hidden="true">{result.status === 'pass' ? '✓' : '!'}</span>
          {result.status}
        </div>
      </header>

      <div className="product-summary">
        <div className="product-photo-stack">
          <img src={images[0].previewUrl} alt={`Scanned package: ${productName}`} />
          {images.length > 1 && <span>+{images.length - 1}</span>}
        </div>
        <div>
          <span className="summary-label">Scanned product</span>
          <h2>{productName}</h2>
          {productDetails.length > 0 && <p>{productDetails.join(' · ')}</p>}
        </div>
        <div className="summary-count">
          <strong>{result.findings.length}</strong>
          <span>reported checks</span>
        </div>
      </div>

      {result.findings.length > 0 ? (
        <ol className="findings-list">
          {result.findings.map((finding, index) => (
            <FindingItem
              key={`${finding.rule_id}-${index}`}
              finding={finding}
              evidence={result.evidence}
              images={images}
              index={index}
            />
          ))}
        </ol>
      ) : (
        <div className="empty-results">
          <h2>No individual findings were returned.</h2>
          <p>The backend did not provide any rule findings for this scan.</p>
        </div>
      )}

      <footer className="results-footer">
        <p>
          PikAI checks visible label declarations. It does not replace an official
          regulatory inspection.
        </p>
        <button className="button button-primary" type="button" onClick={onStartOver}>
          Scan another package
        </button>
      </footer>
    </section>
  )
}
