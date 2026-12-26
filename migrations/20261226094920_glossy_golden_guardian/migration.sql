CREATE TYPE "conversation_status" AS ENUM('waiting', 'open', 'closed');--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "contact_name" text;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "status" "conversation_status" DEFAULT 'waiting'::"conversation_status" NOT NULL;