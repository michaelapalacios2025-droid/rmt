CREATE TABLE `restock_delivery_notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`alert_id` integer NOT NULL,
	`gym_id` integer NOT NULL,
	`employee_id` integer,
	`recipient_name` text NOT NULL,
	`channel` text DEFAULT 'in_app' NOT NULL,
	`created_at` integer NOT NULL,
	`seen_at` integer,
	`push_sent_at` integer,
	`withdrawn_at` integer,
	FOREIGN KEY (`alert_id`) REFERENCES `restock_alerts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action
);
