ALTER TABLE `announcements` ADD COLUMN `cancelled_at` integer;
--> statement-breakpoint
ALTER TABLE `announcements` ADD COLUMN `cancelled_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `announcement_updates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`announcement_id` integer NOT NULL REFERENCES `announcements`(`id`),
	`text` text NOT NULL,
	`posted_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
