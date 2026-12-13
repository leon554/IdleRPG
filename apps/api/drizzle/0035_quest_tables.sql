CREATE TABLE "quests" (
	"userId" uuid NOT NULL,
	"questId" text NOT NULL,
	"startedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"questStartProgress" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"completedAt" timestamp with time zone,
	"claimedAt" timestamp with time zone,
	CONSTRAINT "quests_userId_questId_pk" PRIMARY KEY("userId","questId")
);
--> statement-breakpoint
CREATE TABLE "userStats" (
	"userId" uuid NOT NULL,
	"progress" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "userStats_userId_pk" PRIMARY KEY("userId")
);
--> statement-breakpoint
INSERT INTO "quests" ("userId", "questId", "startedAt", "completedAt", "claimedAt") SELECT "userId", "questId", "startedAt", "claimedAt", "claimedAt" FROM "questProgress";--> statement-breakpoint
DROP TABLE "questProgress" CASCADE;--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "userStats" ADD CONSTRAINT "userStats_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;