CREATE TABLE "rate_plan" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"meal_plan" text DEFAULT 'EP' NOT NULL,
	"adjustment_type" text DEFAULT 'amount' NOT NULL,
	"adjustment" integer DEFAULT 0 NOT NULL,
	"tax_included" boolean DEFAULT false NOT NULL,
	"extra_adult_price" integer DEFAULT 0 NOT NULL,
	"extra_child_price" integer DEFAULT 0 NOT NULL,
	"min_nights" integer DEFAULT 1 NOT NULL,
	"max_nights" integer,
	"min_advance_days" integer,
	"max_advance_days" integer,
	"valid_from" date,
	"valid_to" date,
	"weekdays" integer[],
	"free_cancel_hours" integer,
	"late_cancel_fee" text DEFAULT 'first_night' NOT NULL,
	"no_show_fee" text DEFAULT 'first_night' NOT NULL,
	"deposit_percent" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_plan_room_type" (
	"rate_plan_id" text,
	"room_type_id" text,
	"price" integer,
	CONSTRAINT "rate_plan_room_type_pkey" PRIMARY KEY("rate_plan_id","room_type_id")
);
--> statement-breakpoint
CREATE INDEX "ratePlan_propertyId_idx" ON "rate_plan" ("property_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ratePlan_propertyId_name_uidx" ON "rate_plan" ("property_id","name");--> statement-breakpoint
CREATE INDEX "ratePlanRoomType_roomTypeId_idx" ON "rate_plan_room_type" ("room_type_id");--> statement-breakpoint
ALTER TABLE "rate_plan" ADD CONSTRAINT "rate_plan_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "rate_plan_room_type" ADD CONSTRAINT "rate_plan_room_type_rate_plan_id_rate_plan_id_fkey" FOREIGN KEY ("rate_plan_id") REFERENCES "rate_plan"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "rate_plan_room_type" ADD CONSTRAINT "rate_plan_room_type_room_type_id_room_type_id_fkey" FOREIGN KEY ("room_type_id") REFERENCES "room_type"("id") ON DELETE CASCADE;