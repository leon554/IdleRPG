CREATE TABLE "equipmentCategory" (
	"equipmentId" text NOT NULL,
	"categoryId" text NOT NULL,
	CONSTRAINT "equipmentCategory_equipmentId_categoryId_pk" PRIMARY KEY("equipmentId","categoryId")
);
--> statement-breakpoint
ALTER TABLE "equipment" DROP CONSTRAINT "equipment_categoryId_categories_id_fk";
--> statement-breakpoint
DROP INDEX "equipment_categoryId_index";--> statement-breakpoint
ALTER TABLE "equipmentCategory" ADD CONSTRAINT "equipmentCategory_equipmentId_equipment_id_fk" FOREIGN KEY ("equipmentId") REFERENCES "public"."equipment"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipmentCategory" ADD CONSTRAINT "equipmentCategory_categoryId_categories_id_fk" FOREIGN KEY ("categoryId") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "equipmentCategory_categoryId_index" ON "equipmentCategory" USING btree ("categoryId");--> statement-breakpoint
INSERT INTO "equipmentCategory" ("equipmentId", "categoryId") SELECT "id", "categoryId" FROM "equipment" WHERE "categoryId" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "equipment" DROP COLUMN "categoryId";