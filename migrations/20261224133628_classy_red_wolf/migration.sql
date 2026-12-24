CREATE TABLE "organization" (
	"id" text PRIMARY KEY,
	"owner_id" text NOT NULL,
	"name" text NOT NULL,
	"pan" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"size" text NOT NULL,
	"registration" text,
	"address" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "organization_ownerId_uidx" ON "organization" ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_pan_uidx" ON "organization" ("pan");--> statement-breakpoint
CREATE INDEX "organization_email_idx" ON "organization" ("email");--> statement-breakpoint
ALTER TABLE "organization" ADD CONSTRAINT "organization_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE CASCADE;