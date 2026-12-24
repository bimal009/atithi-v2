CREATE TABLE "file" (
	"id" text PRIMARY KEY,
	"organization_id" text NOT NULL,
	"file_id" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"file_path" text NOT NULL,
	"size" integer NOT NULL,
	"width" integer,
	"height" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "cover_file_id" text;--> statement-breakpoint
ALTER TABLE "property" DROP COLUMN "image";--> statement-breakpoint
CREATE INDEX "file_organizationId_idx" ON "file" ("organization_id");--> statement-breakpoint
ALTER TABLE "file" ADD CONSTRAINT "file_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "property" ADD CONSTRAINT "property_cover_file_id_file_id_fkey" FOREIGN KEY ("cover_file_id") REFERENCES "file"("id") ON DELETE SET NULL;