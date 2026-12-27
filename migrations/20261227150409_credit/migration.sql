CREATE TYPE "credit_kind" AS ENUM('plan', 'topup');--> statement-breakpoint
CREATE TABLE "credit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"organization_id" text NOT NULL,
	"kind" "credit_kind" NOT NULL,
	"amount" integer NOT NULL,
	"used" integer DEFAULT 0 NOT NULL,
	"note" text,
	"added_by" text,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "credit_used_check" CHECK ("used" between 0 and "amount")
);
--> statement-breakpoint
CREATE INDEX "credit_organization_idx" ON "credit" ("organization_id","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "credit_plan_month_uidx" ON "credit" ("organization_id","starts_at") WHERE "kind" = 'plan';--> statement-breakpoint
ALTER TABLE "credit" ADD CONSTRAINT "credit_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "credit" ADD CONSTRAINT "credit_added_by_user_id_fkey" FOREIGN KEY ("added_by") REFERENCES "user"("id") ON DELETE SET NULL;