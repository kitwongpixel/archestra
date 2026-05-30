CREATE TYPE "kb_document_embedding_error" AS ENUM ('rate_limit', 'api_key', 'model_not_found', 'server_error', 'dimension_mismatch', 'unknown');
ALTER TABLE "kb_documents" ADD COLUMN "embedding_error" "kb_document_embedding_error";
UPDATE "kb_documents" SET "embedding_error" = 'unknown' WHERE "embedding_status" = 'failed' AND "embedding_error" IS NULL;
