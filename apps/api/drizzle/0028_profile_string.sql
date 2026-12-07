ALTER TABLE "users" ADD COLUMN "profileString" text;
--> statement-breakpoint
UPDATE "users" SET "profileString" =
	substr('1234', 1 + floor(random() * 4)::int, 1) ||
	substr('abcdefgh', 1 + floor(random() * 8)::int, 1) ||
	substr('abcdefgh', 1 + floor(random() * 8)::int, 1) ||
	substr('abcdefgh', 1 + floor(random() * 8)::int, 1) ||
	substr('1234', 1 + floor(random() * 4)::int, 1) ||
	substr('abcdefghi', 1 + floor(random() * 9)::int, 1);
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "profileString" SET NOT NULL;
