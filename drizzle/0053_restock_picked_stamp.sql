ALTER TABLE `restock_alerts` ADD COLUMN `picked_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `picked_at` integer;
