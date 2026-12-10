UPDATE "categoryLevel" SET "xp" = "xp" * 10;--> statement-breakpoint
UPDATE "categoryLevel" AS cl
SET "level" = recalculated."level"
FROM (
    SELECT c."userId", c."categoryId", COALESCE(MAX(l), 1) AS "level"
    FROM "categoryLevel" AS c
    LEFT JOIN generate_series(2, 99) AS l ON floor(20 * power(l - 1, 3.6)) <= c."xp"
    GROUP BY c."userId", c."categoryId"
) AS recalculated
WHERE cl."userId" = recalculated."userId"
  AND cl."categoryId" = recalculated."categoryId"
  AND cl."level" <> recalculated."level";
