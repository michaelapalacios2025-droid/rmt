CREATE TABLE `promotions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`title` text NOT NULL,
	`deal` text DEFAULT '' NOT NULL,
	`applies_to` text DEFAULT '' NOT NULL,
	`staff_line` text DEFAULT '' NOT NULL,
	`guidelines` text DEFAULT '' NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text,
	`ended_at` integer,
	`created_by` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `promotion_acks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`promotion_id` integer NOT NULL,
	`staff_name` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`promotion_id`) REFERENCES `promotions`(`id`) ON UPDATE no action ON DELETE no action
);
