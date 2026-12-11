ALTER TABLE `gyms` ADD COLUMN `notice_text` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `gyms` ADD COLUMN `notice_by` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `gyms` ADD COLUMN `notice_updated_at` integer;
--> statement-breakpoint
CREATE TABLE `restock_alerts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`item` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`flagged_by` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`created_at` integer NOT NULL,
	`resolved_at` integer,
	`resolved_by` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
