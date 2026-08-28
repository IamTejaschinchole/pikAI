import type {
  ComplianceFinding,
  Evidence,
  ImportStatus,
  PackageType,
  ScanResponse,
} from '../types/scan'

interface ScanRequest {
  files: File[]
  packageType: PackageType
  importStatus: ImportStatus
}

interface ApiErrorBody {
  code?: unknown
  message?: unknown
}

export class ScanApiError extends Error {
  readonly code: string

  constructor(message: string, code: string) {
    super(message)
    this.name = 'ScanApiError'
    this.code = code
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isNullableString = (value: unknown): value is string | null =>
  typeof value === 'string' || value === null

const isEvidence = (value: unknown): value is Evidence => {
  if (!isRecord(value)) {
    return false
  }

  const sourceIsValid =
    value.source === null ||
    (isRecord(value.source) &&
      isNullableString(value.source.image_id) &&
      isNullableString(value.source.region_id) &&
      isNullableString(value.source.description))

  return (
    typeof value.id === 'string' &&
    typeof value.fact === 'string' &&
    isNullableString(value.observed_value) &&
    sourceIsValid &&
    (typeof value.confidence === 'number' || value.confidence === null)
  )
}

const isFinding = (value: unknown): value is ComplianceFinding =>
  isRecord(value) &&
  typeof value.rule_id === 'string' &&
  typeof value.message === 'string' &&
  typeof value.severity === 'string' &&
  Array.isArray(value.evidence_ids) &&
  value.evidence_ids.every((id) => typeof id === 'string')

const isScanResponse = (value: unknown): value is ScanResponse => {
  if (!isRecord(value) || !isRecord(value.extraction) || !isRecord(value.result)) {
    return false
  }

  return (
    typeof value.result.status === 'string' &&
    Array.isArray(value.result.findings) &&
    value.result.findings.every(isFinding) &&
    Array.isArray(value.result.evidence) &&
    value.result.evidence.every(isEvidence)
  )
}

const errorMessageFor = (code: string, status: number, fallback?: string): string => {
  const messages: Record<string, string> = {
    NO_IMAGES_SUPPLIED: 'Add at least one package photo before analyzing.',
    TOO_MANY_IMAGES: 'This scan supports up to five package photos.',
    UNSUPPORTED_IMAGE_TYPE: 'Use a JPEG, PNG, or WebP image.',
    INVALID_IMAGE: 'One of these files is empty or is not a valid image.',
    IMAGE_TOO_LARGE: 'Each package photo must be 10 MB or smaller.',
    MISSING_GEMINI_API_KEY: 'The scanner is not configured on this server yet.',
    GEMINI_REQUEST_FAILURE: 'PikAI could not reach the label-reading service.',
    MALFORMED_GEMINI_RESPONSE: 'PikAI received an analysis it could not understand.',
    EXTRACTION_SCHEMA_VALIDATION_FAILURE:
      'PikAI could not turn this label into a reliable inspection.',
    UNEXPECTED_INTERNAL_FAILURE: 'The scanner ran into an unexpected problem.',
  }

  if (messages[code]) {
    return messages[code]
  }
  if (status >= 500) {
    return 'PikAI could not reach the scanner service. Please try again shortly.'
  }
  return fallback || 'PikAI could not analyze these photos.'
}

export const scanProductLabel = async ({
  files,
  packageType,
  importStatus,
}: ScanRequest): Promise<ScanResponse> => {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file, file.name))
  formData.append('package_type', packageType)

  if (importStatus !== 'unknown') {
    formData.append('is_imported', importStatus === 'imported' ? 'true' : 'false')
  }

  let response: Response
  try {
    response = await fetch('/api/scan', {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new ScanApiError(
      'PikAI could not connect to the scanner. Check your connection and try again.',
      'NETWORK_FAILURE',
    )
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new ScanApiError(
      response.ok
        ? 'PikAI received an unreadable response from the scanner.'
        : 'The scanner returned an unreadable error.',
      'MALFORMED_RESPONSE',
    )
  }

  if (!response.ok) {
    const errorBody: ApiErrorBody = isRecord(body) ? body : {}
    const code = typeof errorBody.code === 'string' ? errorBody.code : `HTTP_${response.status}`
    const fallback = typeof errorBody.message === 'string' ? errorBody.message : undefined
    throw new ScanApiError(errorMessageFor(code, response.status, fallback), code)
  }

  if (!isScanResponse(body)) {
    throw new ScanApiError(
      'PikAI received an incomplete analysis from the scanner.',
      'MALFORMED_RESPONSE',
    )
  }

  return body
}
