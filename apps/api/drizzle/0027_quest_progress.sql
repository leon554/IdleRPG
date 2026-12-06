CREATE TABLE "questProgress" (
	"userId" uuid NOT NULL,
	"questId" text NOT NULL,
	"progress" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"startedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"claimedAt" timestamp with time zone,
	CONSTRAINT "questProgress_userId_questId_pk" PRIMARY KEY("userId","questId")
);
--> statement-breakpoint
ALTER TABLE "questProgress" ADD CONSTRAINT "questProgress_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;