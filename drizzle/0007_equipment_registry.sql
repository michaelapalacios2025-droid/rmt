CREATE TABLE `equipment` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`name` text NOT NULL,
	`type` text DEFAULT '' NOT NULL,
	`brand` text DEFAULT '' NOT NULL,
	`serial` text DEFAULT '' NOT NULL,
	`zone` text DEFAULT '' NOT NULL,
	`code` text NOT NULL,
	`status` text DEFAULT 'working' NOT NULL,
	`service_interval_days` integer,
	`last_service_date` text,
	`active` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `equipment_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`equipment_id` integer NOT NULL,
	`kind` text DEFAULT 'note' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`by_name` text DEFAULT '' NOT NULL,
	`photo_blob_key` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`equipment_id`) REFERENCES `equipment`(`id`) ON UPDATE no action ON DELETE no action
);
