CREATE TABLE `personal_notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`gym_id` integer NOT NULL REFERENCES `gyms`(`id`),
	`employee_id` integer NOT NULL REFERENCES `employees`(`id`),
	`text` text DEFAULT '' NOT NULL,
	`urgency` text DEFAULT 'whenever' NOT NULL,
	`done_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `personal_notes_gym_employee` ON `personal_notes` (`gym_id`, `employee_id`);
