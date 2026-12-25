CREATE TABLE "guest" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"nationality" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" text PRIMARY KEY,
	"reservation_id" text NOT NULL,
	"amount" integer NOT NULL,
	"method" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reservation" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"guest_id" text NOT NULL,
	"room_type_id" text NOT NULL,
	"room_id" text NOT NULL,
	"check_in" date NOT NULL,
	"check_out" date NOT NULL,
	"adults" integer NOT NULL,
	"children" integer DEFAULT 0 NOT NULL,
	"source" text NOT NULL,
	"status" text DEFAULT 'Confirmed' NOT NULL,
	"rate_plan_name" text,
	"nights" jsonb NOT NULL,
	"service_charge" integer NOT NULL,
	"vat" integer NOT NULL,
	"total" integer NOT NULL,
	"paid" integer DEFAULT 0 NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "guest_propertyId_phone_uidx" ON "guest" ("property_id","phone");--> statement-breakpoint
CREATE INDEX "payment_reservationId_idx" ON "payment" ("reservation_id");--> statement-breakpoint
CREATE INDEX "reservation_propertyId_checkIn_idx" ON "reservation" ("property_id","check_in");--> statement-breakpoint
CREATE INDEX "reservation_roomId_idx" ON "reservation" ("room_id");--> statement-breakpoint
CREATE INDEX "reservation_guestId_idx" ON "reservation" ("guest_id");--> statement-breakpoint
ALTER TABLE "guest" ADD CONSTRAINT "guest_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_reservation_id_reservation_id_fkey" FOREIGN KEY ("reservation_id") REFERENCES "reservation"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_guest_id_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guest"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_room_type_id_room_type_id_fkey" FOREIGN KEY ("room_type_id") REFERENCES "room_type"("id");--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_room_id_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "room"("id");