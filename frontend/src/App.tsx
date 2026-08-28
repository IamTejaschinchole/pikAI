import { useEffect, useRef, useState } from 'react'
import { scanProductLabel, ScanApiError } from './api/scan'
import { AnalysisView } from './components/AnalysisView'
import { ImagePicker } from './components/ImagePicker'
import { ResultsView } from './components/ResultsView'
import type {
  ImportStatus,
  PackageType,
  ScanResponse,
  SelectedImage,
} from './types/scan'
import './App.css'

const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_COUNT = 5
const MAX_IMAGE_SIZE = 10 * 1024 * 1024

type AppView = 'scan' | 'analyzing' | 'results' | 'error'

interface ScanFailure {
  message: string
  code: string
}

const makeImageId = () =>
  typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

function App() {
  const [view, setView] = useState<AppView>('scan')
  const [images, setImages] = useState<SelectedImage[]>([])
  const [removingImageId, setRemovingImageId] = useState<string | null>(null)
  const [selectionError, setSelectionError] = useState<string | null>(null)
  const [packageType, setPackageType] = useState<PackageType>('unknown')
  const [importStatus, setImportStatus] = useState<ImportStatus>('unknown')
  const [response, setResponse] = useState<ScanResponse | null>(null)
  const [failure, setFailure] = useState<ScanFailure | null>(null)
  const imagesRef = useRef(images)

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(
    () => () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    },
    [],
  )

  const addFiles = (files: File[]) => {
    if (files.length === 0) {
      return
    }

    const remainingSlots = MAX_IMAGE_COUNT - images.length
    if (remainingSlots <= 0) {
      setSelectionError('This scan already has the maximum of five photos.')
      return
    }

    const supportedFiles = files.filter(
      (file) =>
        ACCEPTED_IMAGE_TYPES.has(file.type) && file.size > 0 && file.size <= MAX_IMAGE_SIZE,
    )
    const rejectedFile = files.find(
      (file) => !ACCEPTED_IMAGE_TYPES.has(file.type) || file.size <= 0,
    )
    const oversizedFile = files.find((file) => file.size > MAX_IMAGE_SIZE)
    const acceptedFiles = supportedFiles.slice(0, remainingSlots)

    if (rejectedFile) {
      setSelectionError('Choose valid JPEG, PNG, or WebP package photos.')
    } else if (oversizedFile) {
      setSelectionError('Each package photo must be 10 MB or smaller.')
    } else if (files.length > remainingSlots) {
      setSelectionError(
        `Only ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'} can be added.`,
      )
    } else {
      setSelectionError(null)
    }

    if (acceptedFiles.length === 0) {
      return
    }

    setImages((currentImages) => [
      ...currentImages,
      ...acceptedFiles.map((file) => ({
        id: makeImageId(),
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ])
  }

  const removeImage = (imageId: string) => {
    if (removingImageId) {
      return
    }

    setRemovingImageId(imageId)
    window.setTimeout(() => {
      setImages((currentImages) => {
        const removedImage = currentImages.find((image) => image.id === imageId)
        if (removedImage) {
          URL.revokeObjectURL(removedImage.previewUrl)
        }
        return currentImages.filter((image) => image.id !== imageId)
      })
      setRemovingImageId(null)
      setSelectionError(null)
    }, 180)
  }

  const analyze = async () => {
    if (images.length === 0) {
      setSelectionError('Add at least one package photo before analyzing.')
      return
    }

    setSelectionError(null)
    setFailure(null)
    setResponse(null)
    setView('analyzing')

    try {
      const scanResponse = await scanProductLabel({
        files: images.map((image) => image.file),
        packageType,
        importStatus,
      })
      setResponse(scanResponse)
      setView('results')
    } catch (error) {
      if (error instanceof ScanApiError) {
        setFailure({ message: error.message, code: error.code })
      } else {
        setFailure({
          message: 'PikAI could not complete this scan. Please try again.',
          code: 'ANALYSIS_FAILURE',
        })
      }
      setView('error')
    }
  }

  const startOver = () => {
    images.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    setImages([])
    setResponse(null)
    setFailure(null)
    setSelectionError(null)
    setPackageType('unknown')
    setImportStatus('unknown')
    setView('scan')
  }

  return (
    <div className={`app-shell view-${view}`}>
      <header className="site-header">
        <button className="wordmark" type="button" onClick={startOver} aria-label="PikAI home">
          pikai<span aria-hidden="true">.</span>
        </button>
        <div className="header-meta">
          <span className="header-line" aria-hidden="true" />
          <span>8-point label check</span>
        </div>
      </header>

      <main>
        {view === 'scan' && (
          <div className="scan-layout page-enter">
            <ImagePicker
              images={images}
              removingImageId={removingImageId}
              errorMessage={selectionError}
              onAddFiles={addFiles}
              onRemoveImage={removeImage}
              onAnalyze={analyze}
            />

            <aside className="scan-aside">
              <section className="context-panel" aria-labelledby="context-heading">
                <div className="section-number">01</div>
                <div>
                  <h2 id="context-heading">About this package</h2>
                  <p>Optional context helps PikAI apply the checks correctly.</p>
                </div>

                <label>
                  Package type
                  <select
                    value={packageType}
                    onChange={(event) => setPackageType(event.target.value as PackageType)}
                  >
                    <option value="unknown">Not sure</option>
                    <option value="retail">Retail</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </label>

                <label>
                  Where was it made?
                  <select
                    value={importStatus}
                    onChange={(event) =>
                      setImportStatus(event.target.value as ImportStatus)
                    }
                  >
                    <option value="unknown">Not sure</option>
                    <option value="domestic">Made in India</option>
                    <option value="imported">Imported</option>
                  </select>
                </label>
              </section>

              <section className="checks-panel" aria-labelledby="checks-heading">
                <div className="section-number">02</div>
                <div>
                  <h2 id="checks-heading">What gets checked</h2>
                  <p>Eight declarations in PikAI V1.</p>
                </div>
                <p className="check-list">
                  MRP · Quantity · Product name · Manufacturer · Origin · Date · Consumer care
                  · Unit sale price
                </p>
              </section>

              <p className="privacy-note">
                Your photos are sent for analysis only after you choose “Analyze label.”
              </p>
            </aside>
          </div>
        )}

        {view === 'analyzing' && <AnalysisView images={images} />}

        {view === 'results' && response && (
          <div className="page-enter">
            <ResultsView response={response} images={images} onStartOver={startOver} />
          </div>
        )}

        {view === 'error' && failure && (
          <section className="error-view page-enter" role="alert">
            <div className="error-mark" aria-hidden="true">
              !
            </div>
            <p className="eyebrow">Scan interrupted</p>
            <h1>Something went wrong.</h1>
            <p>{failure.message}</p>
            <span className="error-code">Reference: {failure.code}</span>
            <div className="error-actions">
              <button className="button button-primary" type="button" onClick={analyze}>
                Try again
              </button>
              <button className="button button-secondary" type="button" onClick={startOver}>
                Choose different photos
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
