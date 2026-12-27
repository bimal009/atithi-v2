CREATE TABLE "member_property" (
	"member_id" text,
	"property_id" text,
	CONSTRAINT "member_property_pkey" PRIMARY KEY("member_id","property_id")
);
--> statement-breakpoint
CREATE INDEX "member_property_property_idx" ON "member_property" ("property_id");--> statement-breakpoint
ALTER TABLE "member_property" ADD CONSTRAINT "member_property_member_id_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "member"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member_property" ADD CONSTRAINT "member_property_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;