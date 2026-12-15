ALTER TABLE "users" ADD COLUMN "bannedAt" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "banReason" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "bannedUntil" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_ban_check" CHECK (("users"."banReason" IS NULL AND "users"."bannedUntil" IS NULL) OR "users"."bannedAt" IS NOT NULL);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_bannedUntil_check" CHECK ("users"."bannedUntil" IS NULL OR "users"."bannedUntil" > "users"."bannedAt");