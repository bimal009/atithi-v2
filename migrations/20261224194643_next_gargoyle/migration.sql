CREATE TABLE "floor" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"level" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "room" ADD COLUMN "floor_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "room" DROP COLUMN "floor";--> statement-breakpoint
CREATE UNIQUE INDEX "floor_propertyId_level_uidx" ON "floor" ("property_id","level");--> statement-breakpoint
CREATE UNIQUE INDEX "floor_propertyId_name_uidx" ON "floor" ("property_id","name");--> statement-breakpoint
CREATE INDEX "room_floorId_idx" ON "room" ("floor_id");--> statement-breakpoint
ALTER TABLE "floor" ADD CONSTRAINT "floor_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_floor_id_floor_id_fkey" FOREIGN KEY ("floor_id") REFERENCES "floor"("id");