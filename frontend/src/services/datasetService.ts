import type { Dataset, PreviewRow, QualityReport, UploadResponse } from "../types";
import { api } from "./api";

export const datasetService = {
  list: () => api.get<Dataset[]>("/datasets").then((r) => r.data),

  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post<UploadResponse>("/datasets/upload", form).then((r) => r.data);
  },

  loadSample: () => api.post<UploadResponse>("/datasets/sample").then((r) => r.data),

  quality: (id: string) => api.get<QualityReport>(`/datasets/${id}/quality`).then((r) => r.data),

  preview: (id: string, limit = 15) =>
    api.get<PreviewRow[]>(`/datasets/${id}/preview`, { params: { limit } }).then((r) => r.data),

  remove: (id: string) => api.delete(`/datasets/${id}`),
};
