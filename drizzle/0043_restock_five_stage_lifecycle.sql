UPDATE `restock_alerts` SET `stage` = 'reviewed' WHERE `stage` = 'acknowledged';
--> statement-breakpoint
UPDATE `restock_alerts` SET `stage` = 'vendor_submitted' WHERE `stage` = 'ordered';
--> statement-breakpoint
UPDATE `restock_alerts` SET `stage` = 'restocked' WHERE `stage` = 'delivered';
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `vendor_scheduled_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `vendor_scheduled_at` integer;
