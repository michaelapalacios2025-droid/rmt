CREATE TABLE `surprise_delivery_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`surprise_id` integer NOT NULL REFERENCES `surprise_deliveries`(`id`),
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer REFERENCES `employees`(`id`),
	`recipient_name` text NOT NULL,
	`channel` text DEFAULT 'in_app' NOT NULL,
	`created_at` integer NOT NULL,
	`seen_at` integer,
	`push_sent_at` integer
);
