ALTER TABLE "library_items"
ADD COLUMN "assetIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

UPDATE "library_items"
SET "assetIds" = ARRAY["assetId"]
WHERE cardinality("assetIds") = 0;
