CREATE TABLE "room_type_price" (
	"room_type_id" text,
	"date" date,
	"price" integer NOT NULL,
	CONSTRAINT "room_type_price_pkey" PRIMARY KEY("room_type_id","date")
);
--> statement-breakpoint
ALTER TABLE "rate_plan" ADD COLUMN "extra_price" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rate_plan" ADD COLUMN "discount_percent" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rate_plan" ADD COLUMN "refundable" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "rate_plan" DROP COLUMN "adjustment_type";--> statement-breakpoint
ALTER TABLE "rate_plan" DROP COLUMN "adjustment";--> statement-breakpoint
ALTER TABLE "rate_plan" DROP COLUMN "extra_adult_price";--> statement-breakpoint
ALTER TABLE "rate_plan" DROP COLUMN "extra_child_price";--> statement-breakpoint
ALTER TABLE "room_type_price" ADD CONSTRAINT "room_type_price_room_type_id_room_type_id_fkey" FOREIGN KEY ("room_type_id") REFERENCES "room_type"("id") ON DELETE CASCADE;