const BASE_URL = 'http://localhost:8000';

export interface UploadResponse {
  success: boolean;
  pdf_name: string;
  num_chunks: number;
  message: string;
}

export interface ChatResponse {
  answer: string;
}

export const uploadPdf = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(error.detail || `Upload failed with status ${response.status}`);
  }

  return response.json();
};

export const sendChatMessage = async (message: string): Promise<ChatResponse> => {
  const response = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Chat request failed' }));
    throw new Error(error.detail || `Chat failed with status ${response.status}`);
  }

  return response.json();
};
