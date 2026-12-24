CREATE TABLE "room" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"room_type_id" text NOT NULL,
	"number" integer NOT NULL,
	"floor" integer NOT NULL,
	"status" text DEFAULT 'Available' NOT NULL,
	"cleaning" text DEFAULT 'Clean' NOT NULL,
	"note" text,
	"until" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "room_propertyId_idx" ON "room" ("property_id");--> statement-breakpoint
CREATE INDEX "room_roomTypeId_idx" ON "room" ("room_type_id");--> statement-breakpoint
CREATE UNIQUE INDEX "room_propertyId_number_uidx" ON "room" ("property_id","number");--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_room_type_id_room_type_id_fkey" FOREIGN KEY ("room_type_id") REFERENCES "room_type"("id") ON DELETE CASCADE;