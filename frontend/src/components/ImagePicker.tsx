import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import type { SelectedImage } from '../types/scan'

interface ImagePickerProps {
  images: SelectedImage[]
  removingImageId: string | null
  errorMessage: string | null
  onAddFiles: (files: File[]) => void
  onRemoveImage: (imageId: string) => void
  onAnalyze: () => void
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp'

export function ImagePicker({
  images,
  removingImageId,
  errorMessage,
  onAddFiles,
  onRemoveImage,
  onAnalyze,
}: ImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    onAddFiles(Array.from(event.currentTarget.files ?? []))
    event.currentTarget.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    onAddFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <section className="scan-panel" aria-labelledby="scan-heading">
      <div className="scan-intro">
        <p className="eyebrow">Package label check</p>
        <h1 id="scan-heading">What’s really on the label?</h1>
        <p className="intro-copy">
          Add clear photos of every side. PikAI reads the declarations and checks eight
          Legal Metrology requirements.
        </p>
      </div>

      <div
        className={`drop-zone ${isDragging ? 'is-dragging' : ''} ${
          images.length > 0 ? 'has-images' : ''
        }`}
        onDragEnter={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setIsDragging(false)
          }
        }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          className="visually-hidden"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          multiple
          onChange={handleInput}
          aria-label="Choose package photos"
        />
        <input
          ref={cameraInputRef}
          className="visually-hidden"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          capture="environment"
          onChange={handleInput}
          aria-label="Take a package photo"
        />

        {images.length === 0 ? (
          <div className="drop-zone-empty">
            <span className="add-mark" aria-hidden="true">
              +
            </span>
            <div>
              <h2>Scan your package</h2>
              <p>Take photos or choose images</p>
            </div>
            <div className="input-actions">
              <button
                className="button button-primary"
                type="button"
                onClick={() => cameraInputRef.current?.click()}
              >
                Take photo
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose images
              </button>
            </div>
            <p className="file-note">JPEG, PNG or WebP · up to 5 images · 10 MB each</p>
          </div>
        ) : (
          <div className="selected-images">
            <div className="selected-images-heading">
              <div>
                <p className="selection-count">
                  {images.length} {images.length === 1 ? 'photo' : 'photos'} ready
                </p>
                <p>Include front, back and side panels when available.</p>
              </div>
              <div className="add-image-actions">
                <button
                  className="text-button"
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={images.length >= 5}
                >
                  Take another
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={images.length >= 5}
                >
                  Add images
                </button>
              </div>
            </div>

            <ul className="image-grid" aria-label="Selected package photos">
              {images.map((image, index) => (
                <li
                  className={`image-tile ${
                    removingImageId === image.id ? 'is-removing' : ''
                  }`}
                  key={image.id}
                >
                  <img
                    src={image.previewUrl}
                    alt={`Selected package photo ${index + 1}: ${image.file.name}`}
                  />
                  <span className="image-number">{String(index + 1).padStart(2, '0')}</span>
                  <button
                    className="remove-image"
                    type="button"
                    onClick={() => onRemoveImage(image.id)}
                    aria-label={`Remove ${image.file.name}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 7l10 10M17 7 7 17" />
                    </svg>
                  </button>
                </li>
              ))}
              {images.length < 5 && (
                <li>
                  <button
                    className="add-tile"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span aria-hidden="true">+</span>
                    Add a side
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {errorMessage && (
        <p className="form-message" role="alert">
          {errorMessage}
        </p>
      )}

      {images.length > 0 && (
        <button className="analyze-button" type="button" onClick={onAnalyze}>
          <span>Analyze label</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M14 7l5 5-5 5" />
          </svg>
        </button>
      )}
    </section>
  )
}
