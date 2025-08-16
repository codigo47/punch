-- CreateEnum
CREATE TYPE "public"."FileType" AS ENUM ('image', 'video', 'audio');

-- CreateTable
CREATE TABLE "public"."task" (
    "uuid" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "project_name" TEXT NOT NULL,
    "street" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "zip" TEXT NOT NULL,
    "trade" TEXT NOT NULL,
    "due_date" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "assignor" TEXT NOT NULL,
    "assignee" TEXT NOT NULL,

    CONSTRAINT "task_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "public"."file" (
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "type" "public"."FileType" NOT NULL,

    CONSTRAINT "file_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "public"."task_file" (
    "task_id" UUID NOT NULL,
    "file_id" UUID NOT NULL,

    CONSTRAINT "task_file_pkey" PRIMARY KEY ("task_id","file_id")
);

-- AddForeignKey
ALTER TABLE "public"."task_file" ADD CONSTRAINT "task_file_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."task"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task_file" ADD CONSTRAINT "task_file_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "public"."file"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
