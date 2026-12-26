ALTER TABLE "messages" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "messages" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "message_status";--> statement-breakpoint
CREATE TYPE "message_status" AS ENUM('pending', 'processing', 'completed');--> statement-breakpoint
ALTER TABLE "messages" ALTER COLUMN "status" SET DATA TYPE "message_status" USING "status"::"message_status";--> statement-breakpoint
ALTER TABLE "messages" ALTER COLUMN "status" SET DEFAULT 'pending'::"message_status";