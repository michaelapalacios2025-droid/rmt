ALTER TABLE `report_checks` ADD COLUMN `shift` text DEFAULT 'closer' NOT NULL;
--> statement-breakpoint
ALTER TABLE `report_checks` ADD COLUMN `checked_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `report_checks` ADD COLUMN `checked_at` integer;
--> statement-breakpoint
ALTER TABLE `equipment_check_items` ADD COLUMN `stamped_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `equipment_check_items` ADD COLUMN `stamped_at` integer;
