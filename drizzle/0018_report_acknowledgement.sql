ALTER TABLE `reports` ADD COLUMN `acknowledged_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `reports` ADD COLUMN `acknowledged_at` integer;
