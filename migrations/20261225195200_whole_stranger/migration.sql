CREATE TYPE "assistant_language" AS ENUM('Nepali', 'English', 'Hindi');--> statement-breakpoint
CREATE TYPE "chat_sender" AS ENUM('guest', 'assistant');--> statement-breakpoint
CREATE TYPE "member_status" AS ENUM('Invited', 'Active');--> statement-breakpoint
CREATE TYPE "team_role" AS ENUM('Admin', 'Manager', 'Accountant');--> statement-breakpoint
ALTER TABLE "member" DROP CONSTRAINT "member_role_id_role_id_fkey";--> statement-breakpoint
DROP TABLE "role";--> statement-breakpoint
DROP INDEX "member_roleId_idx";--> statement-breakpoint
ALTER TABLE "member" ADD COLUMN "role" "team_role" NOT NULL;--> statement-breakpoint
ALTER TABLE "member" DROP COLUMN "role_id";--> statement-breakpoint
ALTER TABLE "assistant" ALTER COLUMN "language" SET DATA TYPE "assistant_language" USING "language"::"assistant_language";--> statement-breakpoint
ALTER TABLE "chat_message" ALTER COLUMN "from" SET DATA TYPE "chat_sender" USING "from"::"chat_sender";--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "status" SET DATA TYPE "member_status" USING "status"::"member_status";--> statement-breakpoint
ALTER TABLE "member" ALTER COLUMN "status" SET DEFAULT 'Invited'::"member_status";