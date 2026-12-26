CREATE TYPE "message_status" AS ENUM('received', 'processing', 'sent', 'delivered', 'read', 'failed');--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "status" "message_status" DEFAULT 'received'::"message_status" NOT NULL;--> statement-breakpoint
UPDATE "messages" SET "status" = 'sent' WHERE "role" <> 'guest';
