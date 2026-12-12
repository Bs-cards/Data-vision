import type { AIResponse } from "../types";
import { api } from "./api";

export const aiService = {
  interpret: (datasetId: string, question?: string) =>
    api
      .post<AIResponse>("/ai/interpret", { dataset_id: datasetId, question: question || null })
      .then((r) => r.data),
};
