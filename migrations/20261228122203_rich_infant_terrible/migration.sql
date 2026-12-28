ALTER TABLE "property" ADD COLUMN "slug" text;--> statement-breakpoint
UPDATE "property" SET "slug" = COALESCE(NULLIF(trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')), ''), 'hotel');--> statement-breakpoint
UPDATE "property" SET "slug" = "slug" || '-' || left("id", 6) WHERE "id" IN (SELECT "id" FROM (SELECT "id", row_number() OVER (PARTITION BY "slug" ORDER BY "created_at") AS "n" FROM "property") AS "same" WHERE "n" > 1);--> statement-breakpoint
ALTER TABLE "property" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "property" ADD CONSTRAINT "property_slug_key" UNIQUE("slug");
