UPDATE "inventory" AS inv
SET "gold" = inv."gold" + refund."amount"
FROM (
    SELECT "userId", SUM("unitPrice" * "quantity") AS "amount"
    FROM "marketListing"
    WHERE "orderType" = 'buy' AND "status" = 'active' AND "resourceId" IN ('quartz', 'clay', 'amethyst', 'emerald', 'ruby', 'diamond_shard', 'sticks', 'pinecone', 'maple_sap', 'acorn', 'vines', 'ancient_seed', 'seeds', 'moss', 'hempseed', 'linseed', 'cocoon', 'venom_sac', 'bone', 'rabbit_foot', 'antler', 'tusk', 'wolf_fang', 'bear_claw')
    GROUP BY "userId"
) AS refund
WHERE inv."userId" = refund."userId";--> statement-breakpoint
DELETE FROM "trades" WHERE "resourceId" IN ('quartz', 'clay', 'amethyst', 'emerald', 'ruby', 'diamond_shard', 'sticks', 'pinecone', 'maple_sap', 'acorn', 'vines', 'ancient_seed', 'seeds', 'moss', 'hempseed', 'linseed', 'cocoon', 'venom_sac', 'bone', 'rabbit_foot', 'antler', 'tusk', 'wolf_fang', 'bear_claw');--> statement-breakpoint
DELETE FROM "marketListing" WHERE "resourceId" IN ('quartz', 'clay', 'amethyst', 'emerald', 'ruby', 'diamond_shard', 'sticks', 'pinecone', 'maple_sap', 'acorn', 'vines', 'ancient_seed', 'seeds', 'moss', 'hempseed', 'linseed', 'cocoon', 'venom_sac', 'bone', 'rabbit_foot', 'antler', 'tusk', 'wolf_fang', 'bear_claw');--> statement-breakpoint
DELETE FROM "task" WHERE "id" IN (SELECT "taskId" FROM "taskRecipeInput" WHERE "resourceId" IN ('quartz', 'clay', 'amethyst', 'emerald', 'ruby', 'diamond_shard', 'sticks', 'pinecone', 'maple_sap', 'acorn', 'vines', 'ancient_seed', 'seeds', 'moss', 'hempseed', 'linseed', 'cocoon', 'venom_sac', 'bone', 'rabbit_foot', 'antler', 'tusk', 'wolf_fang', 'bear_claw'));--> statement-breakpoint
DELETE FROM "resourceCollection" WHERE "resourceId" IN ('quartz', 'clay', 'amethyst', 'emerald', 'ruby', 'diamond_shard', 'sticks', 'pinecone', 'maple_sap', 'acorn', 'vines', 'ancient_seed', 'seeds', 'moss', 'hempseed', 'linseed', 'cocoon', 'venom_sac', 'bone', 'rabbit_foot', 'antler', 'tusk', 'wolf_fang', 'bear_claw');
