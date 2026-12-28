ALTER TABLE "organization" ADD COLUMN "trial_starts_at" timestamp;--> statement-breakpoint
ALTER TABLE "organization" ADD COLUMN "trial_ends_at" timestamp;--> statement-breakpoint
ALTER TABLE "property" ADD COLUMN "custom_domain" text;--> statement-breakpoint
ALTER TABLE "property" ADD CONSTRAINT "property_custom_domain_key" UNIQUE("custom_domain");