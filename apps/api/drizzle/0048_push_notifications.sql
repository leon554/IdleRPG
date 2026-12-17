CREATE TABLE "pushToken" (
	"token" text PRIMARY KEY NOT NULL,
	"userId" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "maxUserTickets" SET DEFAULT 1000;--> statement-breakpoint
ALTER TABLE "notification" ADD COLUMN "pushedAt" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pushToken" ADD CONSTRAINT "pushToken_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pushToken_userId_index" ON "pushToken" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "notification_unpushed_index" ON "notification" USING btree ("createdAt") WHERE "notification"."recipientId" IS NOT NULL AND "notification"."pushedAt" IS NULL;