/*
  Warnings:

  - The primary key for the `Lyrics` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "Lyrics" DROP CONSTRAINT "Lyrics_pkey",
ALTER COLUMN "trackId" SET DATA TYPE BIGINT,
ADD CONSTRAINT "Lyrics_pkey" PRIMARY KEY ("albumId", "trackId");
