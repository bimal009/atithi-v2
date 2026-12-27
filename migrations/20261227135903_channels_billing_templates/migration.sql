CREATE TYPE "issue_priority" AS ENUM('Normal', 'High', 'Urgent');--> statement-breakpoint
CREATE TYPE "issue_status" AS ENUM('Open', 'In progress', 'Resolved');--> statement-breakpoint
CREATE TYPE "notification_kind" AS ENUM('booking', 'payment', 'venue', 'maintenance', 'message');--> statement-breakpoint
CREATE TYPE "template_category" AS ENUM('utility', 'marketing');--> statement-breakpoint
CREATE TYPE "template_language" AS ENUM('English', 'Hindi');--> statement-breakpoint
CREATE TYPE "template_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'PAUSED', 'DISABLED');--> statement-breakpoint
CREATE TYPE "occasion" AS ENUM('Wedding', 'Reception', 'Bratabandha', 'Birthday', 'Meeting', 'Other');--> statement-breakpoint
CREATE TYPE "venue_slot" AS ENUM('Morning', 'Evening', 'Full day');--> statement-breakpoint
CREATE TYPE "website_template" AS ENUM('haven', 'courtyard', 'riverbank', 'lodge');--> statement-breakpoint
CREATE TYPE "billing_period" AS ENUM('halfYearly', 'yearly');--> statement-breakpoint
CREATE TYPE "plan" AS ENUM('starter', 'growth', 'pro');--> statement-breakpoint
CREATE TYPE "subscription_method" AS ENUM('eSewa', 'Khalti', 'Fonepay', 'Bank transfer');--> statement-breakpoint
CREATE TYPE "subscription_status" AS ENUM('pending', 'active', 'rejected');--> statement-breakpoint
ALTER TYPE "conversation_channel" ADD VALUE 'gmail';--> statement-breakpoint
ALTER TYPE "integration_provider" ADD VALUE 'gmail';--> statement-breakpoint
ALTER TYPE "booking_source" ADD VALUE 'Email';--> statement-breakpoint
ALTER TYPE "booking_source" ADD VALUE 'Website';--> statement-breakpoint
CREATE TABLE "knowledge" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "maintenance_issue" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"title" text NOT NULL,
	"place" text NOT NULL,
	"priority" "issue_priority" DEFAULT 'Normal'::"issue_priority" NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"assignee" text DEFAULT '' NOT NULL,
	"status" "issue_status" DEFAULT 'Open'::"issue_status" NOT NULL,
	"reported_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"kind" "notification_kind" NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"href" text NOT NULL,
	"read_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "message_template" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"name" text NOT NULL,
	"text" text NOT NULL,
	"category" "template_category" DEFAULT 'utility'::"template_category" NOT NULL,
	"language" "template_language" DEFAULT 'English'::"template_language" NOT NULL,
	"whatsapp_id" text,
	"whatsapp_name" text,
	"whatsapp_status" "template_status",
	"whatsapp_reason" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quick_reply" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"shortcut" text NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "property_settings" (
	"property_id" text PRIMARY KEY,
	"stay" jsonb,
	"policies" jsonb,
	"taxes" jsonb,
	"notifications" jsonb,
	"security" jsonb
);
--> statement-breakpoint
CREATE TABLE "venue_booking" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"venue_id" text NOT NULL,
	"customer" text NOT NULL,
	"phone" text NOT NULL,
	"occasion" "occasion" NOT NULL,
	"date" date NOT NULL,
	"slot" "venue_slot" NOT NULL,
	"guests" integer NOT NULL,
	"hours" integer,
	"total" integer NOT NULL,
	"advance" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "website" (
	"property_id" text PRIMARY KEY,
	"template" "website_template" DEFAULT 'haven'::"website_template" NOT NULL,
	"content" jsonb,
	"booking_engine" jsonb,
	"seo" jsonb,
	"published_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscription" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"organization_id" text NOT NULL,
	"plan_id" "plan" NOT NULL,
	"period" "billing_period" NOT NULL,
	"amount" integer NOT NULL,
	"method" "subscription_method" NOT NULL,
	"reference" text NOT NULL,
	"status" "subscription_status" DEFAULT 'pending'::"subscription_status" NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "transcript" text;--> statement-breakpoint
ALTER TABLE "integrations" ADD COLUMN "parent_account_id" text;--> statement-breakpoint
ALTER TABLE "integrations" ADD COLUMN "sync_cursor" text;--> statement-breakpoint
ALTER TABLE "knowledge_chunks" ADD COLUMN "knowledge_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "reservation" ADD COLUMN "conversation_id" uuid;--> statement-breakpoint
ALTER TABLE "assistant" DROP COLUMN "website_chat";--> statement-breakpoint
CREATE INDEX "knowledge_property_idx" ON "knowledge" ("property_id");--> statement-breakpoint
CREATE INDEX "knowledge_chunks_knowledge_idx" ON "knowledge_chunks" ("knowledge_id");--> statement-breakpoint
CREATE INDEX "maintenanceIssue_propertyId_idx" ON "maintenance_issue" ("property_id");--> statement-breakpoint
CREATE INDEX "notification_propertyId_idx" ON "notification" ("property_id","created_at");--> statement-breakpoint
CREATE INDEX "messageTemplate_propertyId_idx" ON "message_template" ("property_id");--> statement-breakpoint
CREATE INDEX "messageTemplate_whatsappId_idx" ON "message_template" ("whatsapp_id");--> statement-breakpoint
CREATE UNIQUE INDEX "quickReply_propertyId_shortcut_uidx" ON "quick_reply" ("property_id","shortcut");--> statement-breakpoint
CREATE INDEX "reservation_conversationId_idx" ON "reservation" ("conversation_id");--> statement-breakpoint
CREATE INDEX "venueBooking_propertyId_date_idx" ON "venue_booking" ("property_id","date");--> statement-breakpoint
CREATE INDEX "venueBooking_venueId_date_idx" ON "venue_booking" ("venue_id","date");--> statement-breakpoint
CREATE INDEX "subscription_organization_idx" ON "subscription" ("organization_id","created_at");--> statement-breakpoint
ALTER TABLE "knowledge" ADD CONSTRAINT "knowledge_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "knowledge_chunks" ADD CONSTRAINT "knowledge_chunks_knowledge_id_knowledge_id_fkey" FOREIGN KEY ("knowledge_id") REFERENCES "knowledge"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "maintenance_issue" ADD CONSTRAINT "maintenance_issue_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "message_template" ADD CONSTRAINT "message_template_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "quick_reply" ADD CONSTRAINT "quick_reply_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_conversation_id_conversations_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "property_settings" ADD CONSTRAINT "property_settings_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "venue_booking" ADD CONSTRAINT "venue_booking_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "venue_booking" ADD CONSTRAINT "venue_booking_venue_id_venue_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "venue"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "website" ADD CONSTRAINT "website_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;