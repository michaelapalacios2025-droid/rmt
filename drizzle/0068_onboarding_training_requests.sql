CREATE TABLE `onboarding_training_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL,
	`target_kind` text DEFAULT 'doc' NOT NULL,
	`target_id` integer NOT NULL,
	`employee_id` integer,
	`employee_name` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`trainer_employee_id` integer,
	`trainer_name` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`paired_at` integer,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`trainer_employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action
);
