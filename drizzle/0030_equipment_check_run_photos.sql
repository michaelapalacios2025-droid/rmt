CREATE TABLE `equipment_check_photos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`check_id` integer NOT NULL,
	`blob_key` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`check_id`) REFERENCES `equipment_checks`(`id`) ON UPDATE no action ON DELETE no action
);
