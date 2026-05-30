import type { EmbeddingError } from "@/types";
import {
  AzureEmbeddingError,
  GeminiEmbeddingError,
  OpenAIEmbeddingError,
} from "./embedding-clients";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

function getErrorStatus(error: unknown): number | null {
  if (
    error instanceof AzureEmbeddingError ||
    error instanceof GeminiEmbeddingError ||
    error instanceof OpenAIEmbeddingError
  ) {
    return error.status;
  }

  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === "number") return status;
    if (typeof status === "string") {
      const parsed = Number(status);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  if (error && typeof error === "object" && "statusCode" in error) {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    if (typeof statusCode === "number") return statusCode;
    if (typeof statusCode === "string") {
      const parsed = Number(statusCode);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  return null;
}

function looksLikeDimensionMismatch(message: string): boolean {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("dimension") &&
    (normalized.includes("vector") ||
      normalized.includes("mismatch") ||
      normalized.includes("expected") ||
      normalized.includes("does not match"))
  );
}

export function classifyEmbeddingError(error: unknown): EmbeddingError {
  const status = getErrorStatus(error);
  if (status === 429) return "rate_limit";
  if (status === 401 || status === 403) return "api_key";
  if (status === 404) return "model_not_found";
  if (typeof status === "number" && status >= 500) return "server_error";

  if (looksLikeDimensionMismatch(getErrorMessage(error))) {
    return "dimension_mismatch";
  }

  return "unknown";
}
