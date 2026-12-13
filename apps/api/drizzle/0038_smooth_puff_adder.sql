ALTER TABLE "lottery" ALTER COLUMN "houseFee" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "houseFee" SET DEFAULT 0.3;--> statement-breakpoint
ALTER TABLE "lottery" ALTER COLUMN "winningAmount" SET DATA TYPE integer;