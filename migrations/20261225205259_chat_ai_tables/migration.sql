CREATE TYPE "ai_call_kind" AS ENUM('classify', 'embed', 'chat');--> statement-breakpoint
CREATE TYPE "ai_call_status" AS ENUM('ok', 'http_error', 'parse_error', 'timeout');--> statement-breakpoint
CREATE TYPE "chat_type" AS ENUM('lead', 'customer', 'important', 'general', 'spam');--> statement-breakpoint
CREATE TYPE "conversation_channel" AS ENUM('website', 'whatsapp', 'messenger', 'instagram');--> statement-breakpoint
CREATE TYPE "handled_by" AS ENUM('bot', 'staff');--> statement-breakpoint
CREATE TYPE "message_role" AS ENUM('guest', 'bot', 'staff');--> statement-breakpoint
CREATE TYPE "integration_provider" AS ENUM('whatsapp', 'messenger', 'instagram');--> statement-breakpoint
CREATE TYPE "integration_status" AS ENUM('active', 'expired', 'revoked', 'error');--> statement-breakpoint
CREATE TABLE "ai_calls" (
	"id" bigserial PRIMARY KEY,
	"property_id" text NOT NULL,
	"message_id" uuid,
	"kind" "ai_call_kind" NOT NULL,
	"model" text NOT NULL,
	"input_tokens" integer,
	"output_tokens" integer,
	"latency_ms" integer,
	"status" "ai_call_status" NOT NULL,
	"error" text,
	"intent" text,
	"chat_type" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" text NOT NULL,
	"channel" "conversation_channel" DEFAULT 'website'::"conversation_channel" NOT NULL,
	"integration_id" uuid,
	"external_contact_id" text NOT NULL,
	"chat_type" "chat_type" DEFAULT 'general'::"chat_type" NOT NULL,
	"handled_by" "handled_by" DEFAULT 'bot'::"handled_by" NOT NULL,
	"last_message_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "conversations_property_contact_uq" UNIQUE("property_id","channel","external_contact_id")
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"conversation_id" uuid NOT NULL,
	"role" "message_role" NOT NULL,
	"content" text NOT NULL,
	"intent" text,
	"external_message_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "messages_conversation_external_uq" UNIQUE("conversation_id","external_message_id")
);
--> statement-breakpoint
CREATE TABLE "integrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" text NOT NULL,
	"provider" "integration_provider" NOT NULL,
	"external_account_id" text NOT NULL,
	"access_token" text NOT NULL,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scopes" text[] DEFAULT '{}'::text[] NOT NULL,
	"status" "integration_status" DEFAULT 'active'::"integration_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "integrations_provider_account_uq" UNIQUE("provider","external_account_id")
);
--> statement-breakpoint
CREATE TABLE "knowledge_chunks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" text NOT NULL,
	"source" text NOT NULL,
	"chunk_index" integer NOT NULL,
	"content" text NOT NULL,
	"embedding" vector(1024) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "ai_calls_property_created_idx" ON "ai_calls" ("property_id","created_at");--> statement-breakpoint
CREATE INDEX "conversations_inbox_idx" ON "conversations" ("property_id","last_message_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "messages_conversation_idx" ON "messages" ("conversation_id","created_at");--> statement-breakpoint
CREATE INDEX "integrations_property_idx" ON "integrations" ("property_id");--> statement-breakpoint
CREATE INDEX "integrations_expiry_idx" ON "integrations" ("access_token_expires_at") WHERE "status" = 'active';--> statement-breakpoint
CREATE INDEX "knowledge_chunks_property_idx" ON "knowledge_chunks" ("property_id");--> statement-breakpoint
ALTER TABLE "ai_calls" ADD CONSTRAINT "ai_calls_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "ai_calls" ADD CONSTRAINT "ai_calls_message_id_messages_id_fkey" FOREIGN KEY ("message_id") REFERENCES "messages"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_integration_id_integrations_id_fkey" FOREIGN KEY ("integration_id") REFERENCES "integrations"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "integrations" ADD CONSTRAINT "integrations_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "knowledge_chunks" ADD CONSTRAINT "knowledge_chunks_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;