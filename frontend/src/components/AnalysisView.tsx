import type { SelectedImage } from '../types/scan'

interface AnalysisViewProps {
  images: SelectedImage[]
}

export function AnalysisView({ images }: AnalysisViewProps) {
  const primaryImage = images[0]

  return (
    <section className="analysis-view" aria-live="polite" aria-busy="true">
      <div className="analysis-stack" aria-hidden="true">
        {images.length > 1 && <span className="stack-sheet stack-sheet-back" />}
        {images.length > 2 && <span className="stack-sheet stack-sheet-middle" />}
        <div className="analysis-image">
          <img src={primaryImage.previewUrl} alt="" />
          <span className="scan-line" />
        </div>
        {images.length > 1 && (
          <span className="analysis-count">+{images.length - 1}</span>
        )}
      </div>
      <p className="eyebrow">PikAI check in progress</p>
      <h1>Reading the label…</h1>
      <p className="analysis-copy">
        Checking the declarations visible across{' '}
        {images.length === 1 ? 'this photo' : `these ${images.length} photos`}.
      </p>
      <div className="analysis-pulse" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  )
}
