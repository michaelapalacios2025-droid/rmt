ALTER TABLE `manager_tasks` ADD COLUMN `photo_blob_key` text;
--> statement-breakpoint
ALTER TABLE `manager_tasks` ADD COLUMN `due_date` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `manager_tasks` ADD COLUMN `due_time` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `manager_tasks` ADD COLUMN `urgent` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `manager_tasks` ADD COLUMN `tag` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `manager_tasks` ADD COLUMN `repeat` text DEFAULT 'none' NOT NULL;
