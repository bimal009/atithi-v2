CREATE TABLE "room_type_image" (
	"room_type_id" text,
	"file_id" text,
	"position" integer NOT NULL,
	CONSTRAINT "room_type_image_pkey" PRIMARY KEY("room_type_id","file_id")
);
--> statement-breakpoint
ALTER TABLE "room_type" DROP CONSTRAINT "room_type_cover_file_id_file_id_fkey";--> statement-breakpoint
ALTER TABLE "room_type" DROP COLUMN "cover_file_id";--> statement-breakpoint
CREATE INDEX "roomTypeImage_fileId_idx" ON "room_type_image" ("file_id");--> statement-breakpoint
ALTER TABLE "room_type_image" ADD CONSTRAINT "room_type_image_room_type_id_room_type_id_fkey" FOREIGN KEY ("room_type_id") REFERENCES "room_type"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "room_type_image" ADD CONSTRAINT "room_type_image_file_id_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "file"("id") ON DELETE CASCADE;