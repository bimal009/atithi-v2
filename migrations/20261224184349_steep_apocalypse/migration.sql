CREATE TABLE "room_type" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"code" text NOT NULL,
	"description" text,
	"cover_file_id" text,
	"bed" text NOT NULL,
	"size" integer NOT NULL,
	"adults" integer NOT NULL,
	"max_guests" integer NOT NULL,
	"rate" integer NOT NULL,
	"extra_adult" integer NOT NULL,
	"child" integer NOT NULL,
	"amenities" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "roomType_propertyId_idx" ON "room_type" ("property_id");--> statement-breakpoint
CREATE UNIQUE INDEX "roomType_propertyId_code_uidx" ON "room_type" ("property_id","code");--> statement-breakpoint
CREATE UNIQUE INDEX "roomType_propertyId_name_uidx" ON "room_type" ("property_id","name");--> statement-breakpoint
ALTER TABLE "room_type" ADD CONSTRAINT "room_type_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "room_type" ADD CONSTRAINT "room_type_cover_file_id_file_id_fkey" FOREIGN KEY ("cover_file_id") REFERENCES "file"("id") ON DELETE SET NULL;