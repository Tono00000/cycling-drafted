-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "teamName" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rider" (
    "id" TEXT NOT NULL,
    "pcsSlug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Rider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeasonPoints" (
    "riderId" TEXT NOT NULL,
    "season" INTEGER NOT NULL,
    "points" DOUBLE PRECISION NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SeasonPoints_pkey" PRIMARY KEY ("riderId","season")
);

-- CreateTable
CREATE TABLE "TeamRider" (
    "userId" TEXT NOT NULL,
    "riderId" TEXT NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamRider_pkey" PRIMARY KEY ("userId","riderId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_teamName_key" ON "User"("teamName");

-- CreateIndex
CREATE UNIQUE INDEX "Rider_pcsSlug_key" ON "Rider"("pcsSlug");

-- CreateIndex
CREATE INDEX "SeasonPoints_season_fetchedAt_idx" ON "SeasonPoints"("season", "fetchedAt");

-- CreateIndex
CREATE INDEX "TeamRider_riderId_idx" ON "TeamRider"("riderId");

-- AddForeignKey
ALTER TABLE "SeasonPoints" ADD CONSTRAINT "SeasonPoints_riderId_fkey" FOREIGN KEY ("riderId") REFERENCES "Rider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamRider" ADD CONSTRAINT "TeamRider_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamRider" ADD CONSTRAINT "TeamRider_riderId_fkey" FOREIGN KEY ("riderId") REFERENCES "Rider"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
