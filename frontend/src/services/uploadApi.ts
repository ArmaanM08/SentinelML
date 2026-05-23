import { getToken } from './tokenStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export type UploadListItem = {
  id: number;
  original_filename: string;
  file_extension: string;
  file_size: number;
  status: string;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  processed_rows?: number | null;
};

export type ProcessedDatasetResponse = {
  upload_id: number;
  output_path: string;
  rows: number;
  columns: string[];
  preview: Array<Record<string, unknown>>;
};

export type UploadResult = {
  upload: {
    id: number;
    original_filename: string;
    stored_filename: string;
    file_extension: string;
    mime_type: string;
    file_size: number;
    status: string;
    storage_path: string;
    processed_path: string | null;
    created_at: string;
    updated_at: string;
  };
  processed: ProcessedDatasetResponse;
};

export async function listUploads(): Promise<UploadListItem[]> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/uploads`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!response.ok) {
    throw new Error('Unable to load uploads');
  }

  return response.json() as Promise<UploadListItem[]>;
}

export async function deleteUploadById(id: number): Promise<void> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/uploads/${id}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!response.ok) {
    throw new Error('Unable to delete upload');
  }
}

export async function deleteAllUploads(): Promise<number> {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}/uploads`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error('Unable to delete all uploads');
  }

  const payload = (await response.json()) as { deleted: number };
  return payload.deleted ?? 0;
}

export function uploadFile(
  file: File,
  onProgress: (progress: number) => void,
): Promise<UploadResult> {
  const token = getToken();
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', `${API_BASE_URL}/uploads`);
    if (token) {
      request.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    request.onload = () => {
      try {
        const payload = JSON.parse(request.responseText) as UploadResult & { detail?: string };
        if (request.status >= 200 && request.status < 300) {
          resolve(payload);
          return;
        }
        reject(new Error(payload.detail ?? 'Upload failed'));
      } catch {
        reject(new Error('Upload failed'));
      }
    };

    request.onerror = () => reject(new Error('Upload failed'));

    const formData = new FormData();
    formData.append('file', file);
    request.send(formData);
  });
}
