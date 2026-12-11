ALTER TABLE `restock_alerts` ADD COLUMN `stage` text DEFAULT 'submitted' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `acknowledged_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `acknowledged_at` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `ordered_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `ordered_at` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivered_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivered_at` integer;
--> statement-breakpoint
UPDATE `restock_alerts` SET `stage` = 'delivered', `delivered_by` = `resolved_by`, `delivered_at` = `resolved_at` WHERE `status` = 'restocked';
