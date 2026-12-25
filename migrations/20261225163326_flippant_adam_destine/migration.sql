CREATE TABLE "venue" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"capacity" integer NOT NULL,
	"price" integer NOT NULL,
	"price_unit" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venue_image" (
	"venue_id" text,
	"file_id" text,
	"position" integer NOT NULL,
	CONSTRAINT "venue_image_pkey" PRIMARY KEY("venue_id","file_id")
);
--> statement-breakpoint
CREATE INDEX "venue_propertyId_idx" ON "venue" ("property_id");--> statement-breakpoint
CREATE UNIQUE INDEX "venue_propertyId_name_uidx" ON "venue" ("property_id","name");--> statement-breakpoint
CREATE INDEX "venueImage_fileId_idx" ON "venue_image" ("file_id");--> statement-breakpoint
ALTER TABLE "venue" ADD CONSTRAINT "venue_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "venue_image" ADD CONSTRAINT "venue_image_venue_id_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "venue"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "venue_image" ADD CONSTRAINT "venue_image_file_id_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "file"("id") ON DELETE CASCADE;