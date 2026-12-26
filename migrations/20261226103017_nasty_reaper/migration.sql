ALTER TABLE "messages" ADD COLUMN "is_read" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "messages" SET "is_read" = true WHERE "role" <> 'guest';
