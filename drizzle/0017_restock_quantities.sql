ALTER TABLE `restock_alerts` ADD COLUMN `quantity_on_hand` integer;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `quantity_needed` integer;
