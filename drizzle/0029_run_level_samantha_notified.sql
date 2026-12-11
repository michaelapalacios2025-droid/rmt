ALTER TABLE `equipment_checks` ADD COLUMN `notified_time` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `equipment_checks` ADD COLUMN `notified_how` text DEFAULT '' NOT NULL;
