ALTER TABLE `restock_alerts` ADD COLUMN `delivery_undone_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivery_undone_at` integer;
