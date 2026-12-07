import { apiFetch, apiFetchBlob } from "@/lib/api/client";

export interface UploadedDocument {
  storedPath: string;
  contentType: string;
  sizeBytes: number;
}

export const DocumentsApi = {
  async uploadRegistrationDocument(file: File): Promise<UploadedDocument> {
    const form = new FormData();
    form.append("file", file);
    return apiFetch<UploadedDocument>("/api/registrations/documents/upload", {
      method: "POST",
      body: form,
    });
  },

  /** Downloads a document and opens it in a new tab via a short-lived object URL. */
  async openRegistrationDocument(registrationId: string, documentId: string): Promise<void> {
    const blob = await apiFetchBlob(`/api/registrations/${registrationId}/documents/${documentId}/download`);
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
