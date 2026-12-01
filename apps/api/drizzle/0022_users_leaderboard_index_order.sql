DROP INDEX "users_leaderboard_index";--> statement-breakpoint
CREATE INDEX "users_leaderboard_index" ON "users" USING btree ("totalXp" DESC NULLS FIRST,"createdAt","id");