export type PackageType = 'retail' | 'wholesale' | 'industrial' | 'unknown'

export type ImportStatus = 'unknown' | 'imported' | 'domestic'

export type ComplianceStatus =
  | 'pass'
  | 'fail'
  | 'needs_review'
  | 'not_evaluated'
  | (string & {})

export type FindingSeverity = 'info' | 'warning' | 'error' | (string & {})

export interface ContactObservation {
  name: string | null
  address: string | null
  phone: string | null
  email: string | null
  website: string | null
}

export interface DateObservation {
  label: string
  value: string
}

export interface ProductLabelExtraction {
  product_name: string | null
  product_identity: string | null
  manufacturer: ContactObservation | null
  packer: ContactObservation | null
  importer: ContactObservation | null
  consumer_care: ContactObservation | null
  net_quantity: string | null
  mrp: string | null
  unit_sale_price: string | null
  dates: DateObservation[]
  country_of_origin: string | null
  ingredients: string[]
  other_observations: string[]
  scanned_images: string[]
}

export interface SourceRegionReference {
  image_id: string | null
  region_id: string | null
  description: string | null
}

export interface Evidence {
  id: string
  fact: string
  observed_value: string | null
  source: SourceRegionReference | null
  confidence: number | null
}

export interface ComplianceFinding {
  rule_id: string
  message: string
  severity: FindingSeverity
  evidence_ids: string[]
}

export interface ComplianceResult {
  status: ComplianceStatus
  findings: ComplianceFinding[]
  evidence: Evidence[]
}

export interface ScanResponse {
  extraction: ProductLabelExtraction
  result: ComplianceResult
}

export interface SelectedImage {
  id: string
  file: File
  previewUrl: string
}
