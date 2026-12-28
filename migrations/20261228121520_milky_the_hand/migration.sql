ALTER TABLE "website_content" ADD COLUMN "colors" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "website_content" ADD COLUMN "reviews" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "website_content" ADD COLUMN "closing" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "website" ALTER COLUMN "template" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "website" ALTER COLUMN "template" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "website_template";--> statement-breakpoint
CREATE TYPE "website_template" AS ENUM('haven');--> statement-breakpoint
ALTER TABLE "website" ALTER COLUMN "template" SET DATA TYPE "website_template" USING "template"::"website_template";--> statement-breakpoint
ALTER TABLE "website" ALTER COLUMN "template" SET DEFAULT 'haven'::"website_template";--> statement-breakpoint
ALTER TABLE "website_content" DROP COLUMN "theme";--> statement-breakpoint
ALTER TABLE "website" DROP COLUMN "content";--> statement-breakpoint
DROP TYPE "site_theme";