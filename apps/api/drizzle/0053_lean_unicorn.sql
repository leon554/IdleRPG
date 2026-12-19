ALTER TABLE "task" ADD COLUMN "baseCycleMs" integer;--> statement-breakpoint
UPDATE "task" SET "baseCycleMs" = base.ms FROM (SELECT t.id, round((5 + coalesce(sum(a."delaySeconds"), 0)) * 1000)::int AS ms FROM "task" t LEFT JOIN "taskAction" ta ON ta."taskId" = t.id LEFT JOIN "actions" a ON a.id = ta."actionId" GROUP BY t.id) AS base WHERE base.id = "task".id;--> statement-breakpoint
ALTER TABLE "task" ALTER COLUMN "baseCycleMs" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_baseCycleMs_check" CHECK ("task"."baseCycleMs" > 0);
