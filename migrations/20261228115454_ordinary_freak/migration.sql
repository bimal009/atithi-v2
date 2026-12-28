CREATE TYPE "site_theme" AS ENUM('forest', 'lake', 'brick', 'slate');--> statement-breakpoint
CREATE TABLE "website_content" (
	"property_id" text PRIMARY KEY,
	"theme" "site_theme" DEFAULT 'forest'::"site_theme" NOT NULL,
	"menu" jsonb NOT NULL,
	"hero" jsonb NOT NULL,
	"rooms" jsonb NOT NULL,
	"about" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "website_content" ADD CONSTRAINT "website_content_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;