ALTER TABLE "file" RENAME COLUMN "file_id" TO "imagekit_file_id";--> statement-breakpoint
ALTER TABLE "organization" RENAME COLUMN "pan" TO "pan_number";--> statement-breakpoint
ALTER TABLE "organization" RENAME COLUMN "size" TO "property_count";--> statement-breakpoint
ALTER TABLE "room_type" RENAME COLUMN "size" TO "size_sq_m";--> statement-breakpoint
ALTER TABLE "room_type" RENAME COLUMN "rate" TO "base_price";--> statement-breakpoint
ALTER TABLE "room_type" RENAME COLUMN "extra_adult" TO "extra_adult_price";--> statement-breakpoint
ALTER TABLE "room_type" RENAME COLUMN "child" TO "child_price";--> statement-breakpoint
ALTER TABLE "rate_plan" RENAME COLUMN "extra_price" TO "extra_per_night";--> statement-breakpoint
ALTER TABLE "reservation" RENAME COLUMN "nights" TO "nightly_prices";--> statement-breakpoint
ALTER TABLE "reservation" RENAME COLUMN "paid" TO "paid_amount";--> statement-breakpoint
ALTER TABLE "room" RENAME COLUMN "cleaning" TO "cleaning_status";