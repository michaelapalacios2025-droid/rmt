ALTER TABLE `employees` ADD COLUMN `access_status` text DEFAULT 'pending' NOT NULL;
--> statement-breakpoint
ALTER TABLE `employees` ADD COLUMN `access_requested_at` integer;
--> statement-breakpoint
ALTER TABLE `employees` ADD COLUMN `access_decided_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `employees` ADD COLUMN `access_decided_at` integer;
--> statement-breakpoint
UPDATE `employees` SET `access_status` = 'approved';
