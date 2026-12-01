CREATE TABLE "notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipientId" uuid,
	"type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	CONSTRAINT "notification_expiry_check" CHECK ("notification"."expiresAt" > "notification"."createdAt")
);
--> statement-breakpoint
CREATE TABLE "notificationDismissal" (
	"userId" uuid NOT NULL,
	"notificationId" uuid NOT NULL,
	"dismissedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notificationDismissal_userId_notificationId_pk" PRIMARY KEY("userId","notificationId")
);
--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_recipientId_users_id_fk" FOREIGN KEY ("recipientId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notificationDismissal" ADD CONSTRAINT "notificationDismissal_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notificationDismissal" ADD CONSTRAINT "notificationDismissal_notificationId_notification_id_fk" FOREIGN KEY ("notificationId") REFERENCES "public"."notification"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_recipient_index" ON "notification" USING btree ("recipientId","createdAt") WHERE "notification"."recipientId" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "notification_global_index" ON "notification" USING btree ("expiresAt") WHERE "notification"."recipientId" IS NULL;--> statement-breakpoint
CREATE INDEX "notificationDismissal_notificationId_index" ON "notificationDismissal" USING btree ("notificationId");--> statement-breakpoint
CREATE INDEX "task_startTime_index" ON "task" USING btree ("startTime");