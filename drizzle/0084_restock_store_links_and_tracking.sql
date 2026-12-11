CREATE TABLE `restock_store_links` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`name` text NOT NULL,
	`url` text NOT NULL,
	`added_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `restock_store_links_gym` ON `restock_store_links` (`gym_id`);
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `order_number` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `tracking_number` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `tracking_url` text;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `tracking_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `restock_alerts` ADD COLUMN `tracking_at` integer;
