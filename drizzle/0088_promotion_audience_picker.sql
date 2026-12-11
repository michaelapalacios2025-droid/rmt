ALTER TABLE `promotions` ADD COLUMN `audience` text DEFAULT 'Everyone' NOT NULL;
--> statement-breakpoint
ALTER TABLE `promotions` ADD COLUMN `audience_custom` text DEFAULT '' NOT NULL;
