CREATE TABLE "assistant" (
	"property_id" text PRIMARY KEY,
	"name" text NOT NULL,
	"language" text NOT NULL,
	"hand_over_member_id" text,
	"answer_questions" boolean DEFAULT true NOT NULL,
	"check_rooms" boolean DEFAULT true NOT NULL,
	"hold_rooms" boolean DEFAULT false NOT NULL,
	"confirm_bookings" boolean DEFAULT false NOT NULL,
	"offer_discounts" boolean DEFAULT false NOT NULL,
	"website_chat" boolean DEFAULT false NOT NULL,
	"instructions" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat" (
	"id" text PRIMARY KEY,
	"property_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_message" (
	"id" text PRIMARY KEY,
	"chat_id" text NOT NULL,
	"from" text NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "member" (
	"id" text PRIMARY KEY,
	"organization_id" text NOT NULL,
	"user_id" text,
	"property_id" text,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role_id" text NOT NULL,
	"status" text DEFAULT 'Invited' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role" (
	"id" text PRIMARY KEY,
	"organization_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "chat_propertyId_idx" ON "chat" ("property_id");--> statement-breakpoint
CREATE INDEX "chatMessage_chatId_idx" ON "chat_message" ("chat_id");--> statement-breakpoint
CREATE UNIQUE INDEX "member_organizationId_email_uidx" ON "member" ("organization_id","email");--> statement-breakpoint
CREATE INDEX "member_userId_idx" ON "member" ("user_id");--> statement-breakpoint
CREATE INDEX "member_propertyId_idx" ON "member" ("property_id");--> statement-breakpoint
CREATE INDEX "member_roleId_idx" ON "member" ("role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "role_organizationId_name_uidx" ON "role" ("organization_id","name");--> statement-breakpoint
ALTER TABLE "assistant" ADD CONSTRAINT "assistant_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "assistant" ADD CONSTRAINT "assistant_hand_over_member_id_member_id_fkey" FOREIGN KEY ("hand_over_member_id") REFERENCES "member"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "chat" ADD CONSTRAINT "chat_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "chat_message" ADD CONSTRAINT "chat_message_chat_id_chat_id_fkey" FOREIGN KEY ("chat_id") REFERENCES "chat"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_role_id_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("id");--> statement-breakpoint
ALTER TABLE "role" ADD CONSTRAINT "role_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;