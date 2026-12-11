CREATE TABLE `offline_checkins` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`member_identifier` text NOT NULL,
	`method` text DEFAULT 'phone' NOT NULL,
	`member_name` text DEFAULT '' NOT NULL,
	`logged_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `offline_sales` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`member_identifier` text NOT NULL,
	`member_method` text DEFAULT 'phone' NOT NULL,
	`member_name` text DEFAULT '' NOT NULL,
	`items_json` text DEFAULT '[]' NOT NULL,
	`subtotal_cents` integer DEFAULT 0 NOT NULL,
	`tax_cents` integer DEFAULT 0 NOT NULL,
	`total_cents` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'unpaid' NOT NULL,
	`logged_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
