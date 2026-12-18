UPDATE "users" AS u
SET "totalXp" = totals."xp"
FROM (
    SELECT usr."id" AS "userId", COALESCE(SUM(cl."xp"), 0) AS "xp"
    FROM "users" AS usr
    LEFT JOIN "categoryLevel" AS cl ON cl."userId" = usr."id"
    GROUP BY usr."id"
) AS totals
WHERE u."id" = totals."userId"
  AND u."totalXp" <> totals."xp";
