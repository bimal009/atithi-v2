CREATE TYPE "property_role" AS ENUM('Manager', 'Accountant', 'Member');--> statement-breakpoint
ALTER TABLE "member" DROP CONSTRAINT "member_property_id_property_id_fkey";--> statement-breakpoint
DROP INDEX "member_propertyId_idx";--> statement-breakpoint
ALTER TABLE "member_property" ADD COLUMN "role" "property_role" DEFAULT 'Member'::"property_role" NOT NULL;--> statement-breakpoint
ALTER TABLE "member" ADD COLUMN "invite_token" text;--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "role" SET DATA TYPE text;--> statement-breakpoint
UPDATE "member_property" SET "role" = "member"."role"::"property_role" FROM "member" WHERE "member"."id" = "member_property"."member_id" AND "member"."role" IN ('Manager', 'Accountant');--> statement-breakpoint
UPDATE "member" SET "role" = 'Member' WHERE "role" IN ('Manager', 'Accountant');--> statement-breakpoint
UPDATE "member" SET "invite_token" = gen_random_uuid()::text WHERE "status" = 'Invited';--> statement-breakpoint
DROP TYPE "team_role";--> statement-breakpoint
CREATE TYPE "team_role" AS ENUM('Owner', 'Admin', 'Member');--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "role" SET DATA TYPE "team_role" USING "role"::"team_role";--> statement-breakpoint
ALTER TABLE "member" DROP COLUMN "property_id";--> statement-breakpoint
CREATE UNIQUE INDEX "member_inviteToken_uidx" ON "member" ("invite_token");