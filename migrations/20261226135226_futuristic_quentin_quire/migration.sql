ALTER TABLE "chat_message" DROP CONSTRAINT "chat_message_chat_id_chat_id_fkey";--> statement-breakpoint
DROP TABLE "chat";--> statement-breakpoint
DROP TABLE "chat_message";--> statement-breakpoint
DROP TYPE "chat_sender";