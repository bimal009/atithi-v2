CREATE TABLE "guest_note" (
	"id" text PRIMARY KEY,
	"guest_id" text NOT NULL,
	"author" text NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "guest" ADD COLUMN "vip" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "guestNote_guestId_idx" ON "guest_note" ("guest_id");--> statement-breakpoint
ALTER TABLE "guest_note" ADD CONSTRAINT "guest_note_guest_id_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guest"("id") ON DELETE CASCADE;