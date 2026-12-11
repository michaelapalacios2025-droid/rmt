ALTER TABLE `announcements` ADD COLUMN `start_date` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `announcements` ADD COLUMN `end_date` text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE `announcements` SET `start_date` = `date`, `end_date` = `date` WHERE `start_date` = '';
