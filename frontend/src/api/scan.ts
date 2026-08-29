import type { ScanResponse, PackageType, ApiErrorResponse } from '../types/api';

export class ScanApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', status: number = 500) {
    super(message);
    this.name = 'ScanApiError';
    this.code = code;
    this.status = status;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function checkApiHealth(): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (!res.ok) {
      return { ok: false, message: `Server returned HTTP ${res.status}` };
    }
    const data = await res.json();
    return { ok: true, message: data.status || 'Connected' };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Cannot reach PikAI backend service';
    return { ok: false, message: msg };
  }
}


export async function scanProductLabel(
  files: File[],
  packageType: PackageType = 'unknown',
  isImported?: boolean | null
): Promise<ScanResponse> {
  if (!files || files.length === 0) {
    throw new ScanApiError('Please select at least one product label photo.', 'NO_IMAGES', 400);
  }

  if (files.length > 5) {
    throw new ScanApiError('Maximum 5 photos can be uploaded per scan.', 'TOO_MANY_IMAGES', 400);
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxBytes = 10 * 1024 * 1024; // 10MB

  for (const file of files) {
    if (!allowedTypes.includes(file.type)) {
      throw new ScanApiError(
        `Unsupported file type "${file.type || 'unknown'}" for ${file.name}. Only JPG, PNG, and WebP are supported.`,
        'UNSUPPORTED_TYPE',
        400
      );
    }
    if (file.size > maxBytes) {
      throw new ScanApiError(
        `File ${file.name} exceeds 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
        'IMAGE_TOO_LARGE',
        400
      );
    }
  }

  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  formData.append('package_type', packageType);
  if (isImported !== undefined && isImported !== null) {
    formData.append('is_imported', String(isImported));
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/scan`, {
      method: 'POST',
      body: formData,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Network request failed';
    throw new ScanApiError(
      `Unable to connect to PikAI API server (${errorMsg}). Please check your connection and ensure the backend is running.`,
      'NETWORK_ERROR',
      0
    );
  }

  if (!response.ok) {
    let errorData: ApiErrorResponse | null = null;
    try {
      errorData = await response.json();
    } catch {
      // Ignored if response is not JSON
    }

    const message =
      errorData?.message ||
      errorData?.detail ||
      (response.status === 502
        ? 'Gemini vision service is temporarily unavailable or encountered an extraction failure.'
        : response.status === 500
        ? 'Internal server error while processing the label scan.'
        : `Scan request failed with HTTP ${response.status}`);

    const code = errorData?.code || `HTTP_${response.status}`;
    throw new ScanApiError(message, code, response.status);
  }

  try {
    const data: ScanResponse = await response.json();
    return data;
  } catch {
    throw new ScanApiError('Received an unparseable response from the scan endpoint.', 'MALFORMED_RESPONSE', 502);
  }
}
