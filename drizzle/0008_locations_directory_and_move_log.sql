CREATE TABLE `location_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`name` text NOT NULL,
	`location` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`photo_blob_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `move_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`item_id` integer NOT NULL,
	`item_name` text NOT NULL,
	`from_location` text NOT NULL,
	`to_location` text NOT NULL,
	`moved_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`item_id`) REFERENCES `location_items`(`id`) ON UPDATE no action ON DELETE no action
);
