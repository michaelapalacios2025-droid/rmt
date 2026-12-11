UPDATE `restock_alerts` SET `stage` = 'received' WHERE `stage` = 'reviewed';
--> statement-breakpoint
UPDATE `restock_alerts` SET `stage` = 'ordered' WHERE `stage` IN ('vendor_submitted', 'vendor_scheduled');
--> statement-breakpoint
UPDATE `restock_alerts` SET `stage` = 'put_away' WHERE `stage` = 'restocked';
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `expected_arrival` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivered_quantity` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivery_seen_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `delivery_seen_at` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `put_away_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `put_away_at` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `put_away_location` text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE `restock_alerts` SET `put_away_by` = `delivered_by`, `put_away_at` = `delivered_at` WHERE `stage` = 'put_away';
